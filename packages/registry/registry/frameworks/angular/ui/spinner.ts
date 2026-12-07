import { booleanAttribute, Component, computed, input } from "@angular/core";
import { LucideLoaderCircle } from "@lucide/angular";
import { cn } from "#/lib/cn";

// Spinner — something is loading and its length is unknown, in Angular
// (React's: ui/spinner.tsx, which says how it follows the motion axis). No
// primitive, no family: Lucide's loader circle, a circle with a gap that
// turns. `<svg fuiSpinner></svg>`: the consumer's svg is the icon, drawn from
// @lucide/angular's own icon data with Lucide's attributes, so the element
// is the one React's LoaderCircleIcon renders.
//
// It takes the text colour it sits in (`currentColor`), at the icon size
// beside `text-sm` (`size-icon`); a denser context passes its size
// (`class="size-icon-xs"`). It is `role="status"` named "Loading"; pass
// another `aria-label`, or `aria-hidden` when the text beside it already
// says so. Inside a labelled control (a button) it must be `aria-hidden`, or
// its name joins the button's.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The loader circle's shapes: Lucide's icon node, its paths. */
const PATHS = LucideLoaderCircle.icon.node.flatMap(([tag, attributes]) =>
    tag === "path" ? [String(attributes["d"])] : [],
);

@Component({
    selector: "[fuiSpinner]",
    host: {
        "data-slot": "spinner",
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "[attr.role]": "hidden() ? null : 'status'",
        "[attr.aria-label]": "hidden() ? null : label()",
        "[attr.aria-hidden]": "hidden() ? 'true' : null",
        "[class]": "classes()",
    },
    template: `@for (d of paths; track d) {<svg:path [attr.d]="d" />}`,
})
export class Spinner {
    readonly hidden = input(false, {
        alias: "aria-hidden",
        transform: booleanAttribute,
    });
    readonly label = input("Loading", { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly paths = PATHS;
    protected readonly classes = computed(() =>
        cn("size-icon shrink-0 animate-spin", this.userClass()),
    );
}
