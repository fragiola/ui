import {
    Component,
    computed,
    Directive,
    inject,
    input,
    numberAttribute,
    output,
} from "@angular/core";
import {
    ClipboardIndicator as ClipboardIndicatorPrimitive,
    ClipboardInput as ClipboardInputPrimitive,
    ClipboardRoot as ClipboardRootPrimitive,
    type ClipboardStatusChangeEvent,
    ClipboardTrigger as ClipboardTriggerPrimitive,
} from "@fragiola/primitives-angular/clipboard";
import { LucideCheck, LucideCopy } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Clipboard — a button that copies a text and shows, for a while, that it
// did, in Angular (React's: ui/clipboard.tsx, which says what each part
// announces). Primitives-backed: Fragiola Primitives' Clipboard on every
// base. No family of its own: it composes the field and the Clickable. Each
// part is a directive (or, when it renders an icon, a component) on the
// consumer's own element:
//
//   <div fuiClipboardRoot value="https://…" announcement="Link copied">
//     <div fuiClipboardControl>
//       <input fuiClipboardInput aria-label="Link" />
//       <button fuiClipboardTrigger aria-label="Copy"></button>   the Indicator unless given content
//     </div>
//   </div>
//
// React's Trigger and Indicator take a function of the state as children;
// here the state is the part's `state()`, through its exportAs:
//
//   <button fuiClipboardTrigger #trigger="fuiClipboardTrigger" class="aspect-auto px-3">
//     <span fuiClipboardIndicator></span>{{ trigger.state().copied ? "Copied" : "Copy link" }}
//   </button>
//
// React's `Clipboard.Template.Simple` is ClipboardTemplateSimple
// (`<div fuiClipboardTemplateSimple value="…" aria-label="API key">`), in
// the CLIPBOARD array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class ClipboardPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — a row; `value`, `timeout` and `announcement` go to the primitive. */
@Directive({
    selector: "[fuiClipboardRoot]",
    hostDirectives: [
        {
            directive: ClipboardRootPrimitive,
            inputs: ["value", "timeout", "announcement", "failedAnnouncement"],
            outputs: ["statusChange"],
        },
    ],
    host: { "data-slot": "clipboard", "[class]": "classes()" },
})
export class ClipboardRoot extends ClipboardPart {
    protected readonly own = "flex min-w-0 items-center gap-2";
}

/** Control — the field's box (`field.row`) around the Input and the Trigger. */
@Directive({
    selector: "[fuiClipboardControl]",
    host: { "data-slot": "clipboard-control", "[class]": "classes()" },
})
export class ClipboardControl extends ClipboardPart {
    protected readonly own = cn(
        field.row(),
        "min-h-control items-center pe-0.5",
    );
}

/** Input — the read-only value, the bare control (`field.control`); name it. */
@Directive({
    selector: "[fuiClipboardInput]",
    hostDirectives: [ClipboardInputPrimitive],
    host: { "data-slot": "clipboard-input", "[class]": "classes()" },
})
export class ClipboardInput extends ClipboardPart {
    protected readonly own = cn(
        field.control(),
        "flex-1 truncate font-mono text-xs",
    );
}

/**
 * Indicator — a copy icon, a check while copied, unless given content
 * (`state()` through `#indicator="fuiClipboardIndicator"`); hidden from
 * assistive technology, so it never names the Trigger.
 */
@Component({
    selector: "[fuiClipboardIndicator]",
    exportAs: "fuiClipboardIndicator",
    imports: [LucideCheck, LucideCopy],
    hostDirectives: [ClipboardIndicatorPrimitive],
    host: { "data-slot": "clipboard-indicator", "[class]": "classes()" },
    template: `<ng-content>@if (state().copied) {<svg lucideCheck></svg>} @else {<svg lucideCopy></svg>}</ng-content>`,
})
export class ClipboardIndicator extends ClipboardPart {
    readonly state = inject(ClipboardIndicatorPrimitive).state;
    protected readonly own = "inline-flex items-center gap-2";
}

/**
 * Trigger — a ghost square Clickable, `ring` while copied; the Indicator
 * unless given content (`state()` through `#trigger="fuiClipboardTrigger"`).
 */
@Component({
    selector: "[fuiClipboardTrigger]",
    exportAs: "fuiClipboardTrigger",
    imports: [ClipboardIndicator],
    hostDirectives: [ClipboardTriggerPrimitive],
    host: { "data-slot": "clipboard-trigger", "[class]": "classes()" },
    template: `<ng-content><span fuiClipboardIndicator></span></ng-content>`,
})
export class ClipboardTrigger extends ClipboardPart {
    readonly state = inject(ClipboardTriggerPrimitive).state;
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        "shrink-0 data-copied:text-palette-ring",
    );
}

/**
 * Template.Simple — the common clipboard: the read-only value in the
 * field's box with an icon Trigger ("Copy"), announcing "Copied to
 * clipboard" unless given an `announcement`. A component on the consumer's
 * element (its box left out, `contents`) rendering the Root, so it can give
 * the Root React's default announcement: every Root input and output is
 * forwarded, the `class` to the row; `id` and `aria-label` go to the
 * value's input.
 */
@Component({
    selector: "[fuiClipboardTemplateSimple]",
    imports: [
        ClipboardRoot,
        ClipboardControl,
        ClipboardInput,
        ClipboardTrigger,
    ],
    host: {
        class: "contents",
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
    },
    template: `
        <div
            fuiClipboardRoot
            [value]="value()"
            [timeout]="timeout()"
            [announcement]="announcement()"
            [failedAnnouncement]="failedAnnouncement()"
            (statusChange)="statusChange.emit($event)"
            [class]="userClass()"
        >
            <div fuiClipboardControl>
                <input fuiClipboardInput [attr.id]="id() ?? null" [attr.aria-label]="ariaLabel() ?? null" />
                <button fuiClipboardTrigger aria-label="Copy"></button>
            </div>
        </div>
    `,
})
export class ClipboardTemplateSimple {
    readonly value = input.required<string>();
    readonly timeout = input(3000, { transform: numberAttribute });
    readonly announcement = input("Copied to clipboard");
    readonly failedAnnouncement = input<string>();
    readonly statusChange = output<ClipboardStatusChangeEvent>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly id = input<string>();
    readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
}

/** Clipboard's directives and components, for a component's `imports`. */
export const CLIPBOARD = [
    ClipboardRoot,
    ClipboardControl,
    ClipboardInput,
    ClipboardTrigger,
    ClipboardIndicator,
    ClipboardTemplateSimple,
] as const;
