import { computed, Directive, ElementRef, inject, input } from "@angular/core";
import { tv } from "tailwind-variants";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { FeaturedIcon } from "#/ui/featured-icon";

// Empty — what a list, a table or a search shows when it has nothing to show
// yet, in Angular (React's: ui/empty.tsx). No primitive, no family of its
// own: the Icon is the Featured Icon at `size-12`, the Title the heading
// type, the Description secondary text, the Actions a row of Clickables you
// pass. Each part is a directive on the consumer's own element:
//
//   <div fuiEmptyRoot>               a centred column, no box of its own
//     <div fuiEmptyHeader>           the icon, the title and the description
//       <span fuiEmptyIcon>          a Featured Icon (its colour is the palette class it carries)
//       <h3 fuiEmptyTitle>           Text.Heading at its element's level (h3 by default)
//       <p fuiEmptyDescription>      secondary text, its width kept readable
//     <div fuiEmptyActions>          the buttons under the header
//
// Spacing comes from the spacing scale, so the density axis reaches it.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Text.Heading's look (atoms/text): its size follows its level. */
const heading = tv({
    base: "font-semibold text-palette-contrast",
    variants: {
        hierarchy: {
            h1: "text-2xl",
            h2: "text-xl",
            h3: "text-lg",
        },
    },
});

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class EmptyPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiEmptyRoot]",
    host: { "data-slot": "empty", "[class]": "classes()" },
})
export class EmptyRoot extends EmptyPart {
    protected readonly own = cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6",
        "p-6 text-center text-sm text-balance text-palette-contrast",
    );
}

@Directive({
    selector: "[fuiEmptyHeader]",
    host: { "data-slot": "empty-header", "[class]": "classes()" },
})
export class EmptyHeader extends EmptyPart {
    protected readonly own = "flex max-w-sm flex-col items-center gap-2";
}

/** The icon: a Featured Icon at `size-12` (its ARIA and colour as the Featured Icon's). */
@Directive({
    selector: "[fuiEmptyIcon]",
    host: { "data-slot": "empty-icon" },
})
export class EmptyIcon extends FeaturedIcon {
    protected override readonly extra = "mb-2 size-12";
}

/** The title: Text.Heading at its element's level (`<h3 fuiEmptyTitle>`; any other element reads as h3). */
@Directive({
    selector: "[fuiEmptyTitle]",
    host: { "data-slot": "empty-title", "[class]": "titleClasses()" },
})
export class EmptyTitle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    private readonly level = level(inject<ElementRef<HTMLElement>>(ElementRef));
    protected readonly titleClasses = computed(() =>
        heading({
            hierarchy: this.level,
            className: cn("leading-snug", this.userClass()),
        }),
    );
}

function level(host: ElementRef<HTMLElement>): "h1" | "h2" | "h3" {
    const tag = host.nativeElement.tagName.toLowerCase();
    return tag === "h1" || tag === "h2" ? tag : "h3";
}

@Directive({
    selector: "[fuiEmptyDescription]",
    host: { "data-slot": "empty-description", "[class]": "classes()" },
})
export class EmptyDescription extends EmptyPart {
    protected readonly own = cn(
        foundation.secondary(),
        "text-sm leading-relaxed",
    );
}

@Directive({
    selector: "[fuiEmptyActions]",
    host: { "data-slot": "empty-actions", "[class]": "classes()" },
})
export class EmptyActions extends EmptyPart {
    protected readonly own = "flex flex-wrap items-center justify-center gap-2";
}

/** Empty's directives, for a component's `imports`. */
export const EMPTY = [
    EmptyRoot,
    EmptyHeader,
    EmptyIcon,
    EmptyTitle,
    EmptyDescription,
    EmptyActions,
] as const;
