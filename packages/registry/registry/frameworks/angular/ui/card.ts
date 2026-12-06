import { computed, Directive, ElementRef, inject, input } from "@angular/core";
import { tv } from "tailwind-variants";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Card — a group of content that stands on the floor, in Angular (React's:
// ui/card.tsx, which says why the box is the raised tier and a colour is a
// palette, never a variant). Each part is a directive on the consumer's own
// element:
//
//   <div fuiCardRoot>               the raised box, a column
//     <div fuiCardHeader>           the title and description, with the Action beside them
//       <h3 fuiCardTitle>           Text.Heading's look, its level its element (h3 by default)
//       <p fuiCardDescription>      secondary text (`foundation.secondary`)
//       <div fuiCardAction>         at the header's inline end, over both rows
//     <div fuiCardContent>          the body
//     <div fuiCardFooter>           a row of actions
//
// Every part pads its own inline sides, so a full-bleed child (an image, a
// table) goes in the Root between them.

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
abstract class CardPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiCardRoot]",
    host: { "data-slot": "card", "[class]": "classes()" },
})
export class CardRoot extends CardPart {
    protected readonly own = cn(
        foundation.raised(),
        "flex flex-col gap-6 py-6 text-sm",
    );
}

@Directive({
    selector: "[fuiCardHeader]",
    host: { "data-slot": "card-header", "[class]": "classes()" },
})
export class CardHeader extends CardPart {
    protected readonly own = cn(
        "grid auto-rows-min items-start gap-1.5 px-6",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto]",
    );
}

/** The title: Text.Heading at its element's level (`<h3 fuiCardTitle>`; any other element reads as h3). */
@Directive({
    selector: "[fuiCardTitle]",
    host: { "data-slot": "card-title", "[class]": "titleClasses()" },
})
export class CardTitle {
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
    selector: "[fuiCardDescription]",
    host: { "data-slot": "card-description", "[class]": "classes()" },
})
export class CardDescription extends CardPart {
    protected readonly own = cn(foundation.secondary(), "text-sm");
}

@Directive({
    selector: "[fuiCardAction]",
    host: { "data-slot": "card-action", "[class]": "classes()" },
})
export class CardAction extends CardPart {
    protected readonly own =
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end";
}

@Directive({
    selector: "[fuiCardContent]",
    host: { "data-slot": "card-content", "[class]": "classes()" },
})
export class CardContent extends CardPart {
    protected readonly own = "px-6";
}

@Directive({
    selector: "[fuiCardFooter]",
    host: { "data-slot": "card-footer", "[class]": "classes()" },
})
export class CardFooter extends CardPart {
    protected readonly own = "flex items-center gap-2 px-6";
}

/** Card's directives, for a component's `imports`. */
export const CARD = [
    CardRoot,
    CardHeader,
    CardTitle,
    CardDescription,
    CardAction,
    CardContent,
    CardFooter,
] as const;
