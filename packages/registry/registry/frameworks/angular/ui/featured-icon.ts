import { computed, Directive, input } from "@angular/core";
import { cn } from "#/lib/cn";

// Featured Icon — an icon in a tinted circle, in Angular (React's:
// ui/featured-icon.tsx): the mark that leads an empty state, a confirmation
// or a feature row. No primitive, no family: the palette's `soft` tint with
// the icon in its `accent`, so its colour is only the palette class it
// carries or inherits. No colour or size variant: the size is a class
// (`size-12`), the icon the illustration size unless it sets its own.
//
//   <span fuiFeaturedIcon><svg lucideCheck></svg></span>
//
// Decorative by default (`aria-hidden`); with an `aria-label` (or
// `aria-labelledby`) it is an image (`role="img"`), no longer hidden. The
// ARIA attributes are inputs, so the part reads them (React reads its
// props) and writes them back on the element.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiFeaturedIcon]",
    host: {
        "data-slot": "featured-icon",
        "[attr.role]": "resolvedRole()",
        "[attr.aria-hidden]": "hidden()",
        "[attr.aria-label]": "ariaLabel()",
        "[attr.aria-labelledby]": "ariaLabelledby()",
        "[class]": "classes()",
    },
})
export class FeaturedIcon {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly ariaLabelledby = input<string | undefined>(undefined, {
        alias: "aria-labelledby",
    });
    readonly ariaHidden = input<boolean | "true" | "false" | undefined>(
        undefined,
        { alias: "aria-hidden" },
    );
    readonly role = input<string | undefined>(undefined);
    /** Classes a part built on it adds before the consumer's (Empty's Icon). */
    protected readonly extra: ClassValue = "";

    readonly #labelled = computed(
        () =>
            this.ariaLabel() !== undefined ||
            this.ariaLabelledby() !== undefined,
    );
    protected readonly resolvedRole = computed(
        () => this.role() ?? (this.#labelled() ? "img" : undefined),
    );
    protected readonly hidden = computed(
        () => this.ariaHidden() ?? (this.#labelled() ? undefined : true),
    );
    protected readonly classes = computed(() =>
        cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
            "bg-palette-soft text-palette-accent",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-lg",
            this.extra,
            this.userClass(),
        ),
    );
}
