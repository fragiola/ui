import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    type Align,
    HoverCardPopup,
    HoverCardPortal,
    HoverCardPositioner,
    HoverCardRoot as HoverCardRootPrimitive,
    HoverCardTrigger as HoverCardTriggerPrimitive,
    type Side,
} from "@fragiola/primitives-angular/hover-card";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Hover Card — a preview of what is behind a link, shown while the link is
// hovered or keyboard-focused, in Angular (React's: ui/hover-card.tsx). It is
// not modal and never takes the focus; it stays open while the pointer is
// over it. It composes `popup.content` with a card's padding and width. The
// trigger is the consumer's link (`fuiTextLink` beside it for the look);
// `delay` and `closeDelay` are the Root's.
//
//   <ng-container fuiHoverCardRoot>                renders no element
//     <a fuiHoverCardTrigger fuiTextLink href="…">@fragiola</a>
//     <ng-template fuiHoverCardContent>            created when it opens
//       …
//     </ng-template>
//   </ng-container>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Root — holds the card's state (`[(open)]`, `delay`, `closeDelay`). It renders no element. */
@Directive({
    selector: "[fuiHoverCardRoot]",
    hostDirectives: [
        {
            directive: HoverCardRootPrimitive,
            inputs: [
                "open",
                "defaultOpen",
                "handle",
                "triggerId",
                "defaultTriggerId",
                "delay",
                "closeDelay",
            ],
            outputs: ["openChange", "openChangeDetails", "openChangeComplete"],
        },
    ],
    host: { "data-slot": "hover-card" },
})
export class HoverCardRoot {}

/** Trigger — the consumer's link. */
@Directive({
    selector: "[fuiHoverCardTrigger]",
    hostDirectives: [
        {
            directive: HoverCardTriggerPrimitive,
            inputs: ["handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "hover-card-trigger" },
})
export class HoverCardTrigger {}

/** The portal, positioner and popup around a Content's template. */
@Component({
    selector: "fui-hover-card-frame",
    imports: [
        HoverCardPortal,
        HoverCardPositioner,
        HoverCardPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *hoverCardPortal><div hoverCardPositioner [class]="positionerClass" [collisionPadding]="content.collisionPadding" [side]="content.side()" [align]="content.align()" [sideOffset]="content.sideOffset()" [alignOffset]="content.alignOffset()"><div hoverCardPopup data-slot="hover-card-content" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class HoverCardFrame {
    protected readonly content = inject(HoverCardContent);
    protected readonly positionerClass = "isolate z-50 outline-none";
}

/** Content — the card (`popup.content`, 16rem wide, padded), 4px from its trigger. */
@Directive({ selector: "[fuiHoverCardContent]" })
export class HoverCardContent extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side | undefined>(undefined);
    readonly align = input<Align | undefined>(undefined);
    readonly sideOffset = input<number>(4);
    readonly alignOffset = input<number | undefined>(undefined);
    readonly collisionPadding = POSITIONER_DEFAULTS.collisionPadding;
    readonly classes = computed(() =>
        cn(popup.content(), "w-64 p-4", this.userClass()),
    );
    protected readonly frame = HoverCardFrame;
}

/** Hover Card's directives, for a component's `imports`. */
export const HOVER_CARD = [
    HoverCardRoot,
    HoverCardTrigger,
    HoverCardContent,
] as const;
