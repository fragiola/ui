import { computed, Directive, input } from "@angular/core";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Alert — a message that stays in the page, in Angular (React's:
// ui/alert.tsx, which says why its box is the control box and its colour
// only the palette class it carries: `class="palette-danger"` on the Root is
// a red stroke with red text, never a red block). No primitive, no family of
// its own. Each part is a directive on the consumer's own element:
//
//   <div fuiAlertRoot>              the box; pass `role="alert"` (or "status") for one inserted by an action
//     <span fuiAlertIcon>           the mark at the inline start (decorative)
//     <div fuiAlertTitle>           the label type
//     <div fuiAlertDescription>     secondary text
//     <div fuiAlertActions>         a row of buttons under the text
//
// The text sits in the column after the Icon whenever there is one.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class AlertPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

// The text column: after the Icon when there is one.
const COLUMN = "group-has-data-[slot=alert-icon]/alert:col-start-2";

@Directive({
    selector: "[fuiAlertRoot]",
    host: { "data-slot": "alert", "[class]": "classes()" },
})
export class AlertRoot extends AlertPart {
    protected readonly own = cn(
        foundation.box(),
        "group/alert grid w-full grid-cols-1 items-start gap-x-3 gap-y-1",
        "rounded-lg px-4 py-3 text-sm",
        "has-data-[slot=alert-icon]:grid-cols-[auto_1fr]",
    );
}

@Directive({
    selector: "[fuiAlertIcon]",
    host: {
        "data-slot": "alert-icon",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
})
export class AlertIcon extends AlertPart {
    protected readonly own = cn(
        "flex h-5 shrink-0 items-center text-palette-accent",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-icon",
    );
}

@Directive({
    selector: "[fuiAlertTitle]",
    host: { "data-slot": "alert-title", "[class]": "classes()" },
})
export class AlertTitle extends AlertPart {
    protected readonly own = cn(COLUMN, "min-h-5 font-medium leading-5");
}

@Directive({
    selector: "[fuiAlertDescription]",
    host: { "data-slot": "alert-description", "[class]": "classes()" },
})
export class AlertDescription extends AlertPart {
    protected readonly own = cn(
        COLUMN,
        foundation.secondary(),
        "text-sm [&_p]:leading-relaxed",
    );
}

@Directive({
    selector: "[fuiAlertActions]",
    host: { "data-slot": "alert-actions", "[class]": "classes()" },
})
export class AlertActions extends AlertPart {
    protected readonly own = cn(
        COLUMN,
        "mt-2 flex flex-wrap items-center gap-2",
    );
}

/** Alert's directives, for a component's `imports`. */
export const ALERT = [
    AlertRoot,
    AlertIcon,
    AlertTitle,
    AlertDescription,
    AlertActions,
] as const;
