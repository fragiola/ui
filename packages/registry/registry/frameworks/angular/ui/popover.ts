import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    inject,
    input,
} from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import {
    type Align,
    type FocusTarget,
    PopoverClose as PopoverClosePrimitive,
    PopoverDescription as PopoverDescriptionPrimitive,
    PopoverPopup,
    PopoverPortal,
    PopoverPositioner,
    PopoverRoot as PopoverRootPrimitive,
    PopoverTitle as PopoverTitlePrimitive,
    PopoverTrigger as PopoverTriggerPrimitive,
    type Side,
} from "@fragiola/primitives-angular/popover";
import { LucideX } from "@lucide/angular";
import { ClickableButton, clickable } from "#/atoms/clickable";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Popover — a floating surface positioned against a trigger, in Angular
// (React's: ui/popover.tsx, which says why it composes `popup.content` and
// not `layer.panel`). Title and Description wear Text's looks, the close
// affordance is Clickable.Button (icon, square, small) at the popup's
// inline-end corner.
//
// Content is a directive on the consumer's `<ng-template>`: the portal, the
// positioner and the popup are rendered around it when the popover opens,
// and its children are created then, as React mounts them.
//
//   <ng-container fuiPopoverRoot>                  renders no element
//     <button fuiPopoverTrigger fuiClickableButton variant="outline">Open</button>
//     <ng-template fuiPopoverContent [class]="'w-80'">
//       <h2 fuiPopoverTitle>Dimensions</h2>
//       <p fuiPopoverDescription>…</p>
//       <button fuiPopoverClose>Done</button>
//     </ng-template>
//   </ng-container>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Text.Heading's (h2) and Text.Paragraph's own classes (atoms/text): React renders Title and Description through them. */
const TEXT_HEADING_H2 = "font-semibold text-palette-contrast text-xl";
const TEXT_PARAGRAPH = "text-palette-contrast text-sm";

/** Root — holds the popover's state (`[(open)]`, `handle`). It renders no element. */
@Directive({
    selector: "[fuiPopoverRoot]",
    hostDirectives: [
        {
            directive: PopoverRootPrimitive,
            inputs: [
                "open",
                "defaultOpen",
                "handle",
                "triggerId",
                "defaultTriggerId",
            ],
            outputs: ["openChange", "openChangeDetails", "openChangeComplete"],
        },
    ],
    host: { "data-slot": "popover" },
})
export class PopoverRoot {}

/** Trigger — the consumer's button (`fuiClickableButton` beside it for the look). */
@Directive({
    selector: "[fuiPopoverTrigger]",
    hostDirectives: [
        {
            directive: PopoverTriggerPrimitive,
            inputs: ["disabled", "handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "popover-trigger" },
})
export class PopoverTrigger {}

/** The portal, positioner and popup around a Content's template. */
@Component({
    selector: "fui-popover-frame",
    imports: [
        PopoverPortal,
        PopoverPositioner,
        PopoverPopup,
        PopoverClosePrimitive,
        ClickableButton,
        LucideX,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *popoverPortal><div popoverPositioner [class]="positionerClass" [collisionPadding]="content.collisionPadding" [side]="content.side()" [align]="content.align()" [sideOffset]="content.sideOffset()" [alignOffset]="content.alignOffset()"><div popoverPopup data-slot="popover-content" [class]="content.classes()" [initialFocus]="content.initialFocus()" [finalFocus]="content.finalFocus()">@if (content.showClose()) {<button popoverClose fuiClickableButton variant="icon" shape="square" size="sm" aria-label="Close" [class]="closeClass"><svg lucideX></svg></button>}<ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class PopoverFrame {
    protected readonly content = inject(PopoverContent);
    protected readonly positionerClass = "z-50 outline-none";
    /** The corner close button's place (its surface is Clickable.Button's). */
    protected readonly closeClass = "absolute top-4 end-4";
}

/**
 * Content — the popup (`popup.content`), with the close affordance
 * (`showClose`, on by default), placed against the trigger.
 */
@Directive({ selector: "[fuiPopoverContent]" })
export class PopoverContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side | undefined>(undefined);
    readonly align = input<Align | undefined>(undefined);
    readonly sideOffset = input<number | undefined>(undefined);
    readonly alignOffset = input<number | undefined>(undefined);
    readonly initialFocus = input<FocusTarget>(undefined);
    readonly finalFocus = input<FocusTarget>(undefined);
    /** Whether to render the close affordance: a boolean that toggles a part, not a style variant. */
    readonly showClose = input(true, { transform: booleanAttribute });
    readonly collisionPadding = POSITIONER_DEFAULTS.collisionPadding;
    readonly classes = computed(() => cn(popup.content(), this.userClass()));
    protected readonly frame = PopoverFrame;
}

/** Title — Text.Heading's look (h2). */
@Directive({
    selector: "[fuiPopoverTitle]",
    hostDirectives: [{ directive: PopoverTitlePrimitive, inputs: ["id"] }],
    host: { "data-slot": "popover-title", "[class]": "classes()" },
})
export class PopoverTitle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(TEXT_HEADING_H2, "text-palette-contrast", this.userClass()),
    );
}

/** Description — Text.Paragraph's look, secondary. */
@Directive({
    selector: "[fuiPopoverDescription]",
    hostDirectives: [
        { directive: PopoverDescriptionPrimitive, inputs: ["id"] },
    ],
    host: { "data-slot": "popover-description", "[class]": "classes()" },
})
export class PopoverDescription {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(TEXT_PARAGRAPH, "text-palette-accent/85", this.userClass()),
    );
}

/**
 * Close — closes the popover: Clickable.Button's surface, ghost and small
 * unless `variant` and `size` say otherwise (React's `render` replaces the
 * whole button; here the button is the consumer's element, so its look is
 * the part's inputs).
 */
@Directive({
    selector: "[fuiPopoverClose]",
    hostDirectives: [
        PopoverClosePrimitive,
        {
            directive: Button,
            inputs: ["disabled", "focusableWhenDisabled", "type"],
        },
    ],
    host: { "data-slot": "popover-close", "[class]": "classes()" },
})
export class PopoverClose {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("ghost");
    readonly size = input<"xs" | "sm" | "md">("sm");
    readonly shape = input<"auto" | "square">("auto");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #button = inject(Button);
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.#button.disabled() || undefined,
            }),
            this.userClass(),
        ),
    );
}

/** Popover's directives and components, for a component's `imports`. */
export const POPOVER = [
    PopoverRoot,
    PopoverTrigger,
    PopoverContent,
    PopoverTitle,
    PopoverDescription,
    PopoverClose,
] as const;
