import { computed, Directive, ElementRef, inject, input } from "@angular/core";
import { tv } from "tailwind-variants";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Text — the typography every other part points at, in Angular (React's:
// atoms/text/index.tsx). Each part is a directive on the consumer's own
// element: `<h2 fuiTextHeading>`, `<p fuiTextParagraph>`, `<a fuiTextLink>`.
// Text has no colour of its own: it reads the roles of the palette it sits in.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const headingVariants = tv({
    base: "font-semibold text-palette-contrast",
    variants: {
        hierarchy: {
            h1: "text-2xl",
            h2: "text-xl",
            h3: "text-lg",
        },
    },
});

/** The settled secondary text: a byline, a hint. */
export const SECONDARY_TEXT = "text-palette-accent/85";

/** A link in running text, and a button that reads as one (Text.Clickable). */
export const LINK_TEXT = `${foundation.focus()} rounded-sm text-palette-contrast underline decoration-palette-line underline-offset-4 transition-colors duration-150 hover:decoration-current`;

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class TextPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** A heading: its level is its element (`<h2 fuiTextHeading>`), and its size follows it. */
@Directive({
    selector: "[fuiTextHeading]",
    host: { "[class]": "classes()" },
})
export class TextHeading extends TextPart {
    protected readonly own = headingVariants({
        hierarchy: level(inject<ElementRef<HTMLElement>>(ElementRef)),
    });
}

function level(host: ElementRef<HTMLElement>): "h1" | "h2" | "h3" {
    const tag = host.nativeElement.tagName.toLowerCase();
    return tag === "h2" || tag === "h3" ? tag : "h1";
}

@Directive({
    selector: "[fuiTextParagraph]",
    host: { "[class]": "classes()" },
})
export class TextParagraph extends TextPart {
    protected readonly own = "text-palette-contrast text-sm";
}

@Directive({
    selector: "[fuiTextLink]",
    host: { "[class]": "classes()" },
})
export class TextLink extends TextPart {
    protected readonly own = LINK_TEXT;
}

@Directive({
    selector: "[fuiTextSmall]",
    host: { "[class]": "classes()" },
})
export class TextSmall extends TextPart {
    protected readonly own = "text-palette-contrast text-xs italic";
}

@Directive({
    selector: "[fuiTextLabel]",
    host: { "[class]": "classes()" },
})
export class TextLabel extends TextPart {
    protected readonly own = "text-palette-accent text-sm font-medium block";
}

@Directive({
    selector: "[fuiTextError]",
    host: { "[class]": "classes()" },
})
export class TextError extends TextPart {
    protected readonly own = "palette-danger text-xs text-palette-accent";
}

@Directive({
    selector: "[fuiTextStrong]",
    host: { "[class]": "classes()" },
})
export class TextStrong extends TextPart {
    protected readonly own = "text-palette-contrast text-sm font-semibold";
}

@Directive({
    selector: "[fuiTextHighlight]",
    host: { "[class]": "classes()" },
})
export class TextHighlight extends TextPart {
    protected readonly own = "text-palette-contrast text-sm";
}

/** A button that reads as a link in running text: `<button fuiTextClickable>`, `type="button"` unless given. */
@Directive({
    selector: "[fuiTextClickable]",
    host: { "[class]": "classes()", "[attr.type]": "type()" },
})
export class TextClickable extends TextPart {
    readonly type = input<"button" | "submit" | "reset">("button");
    protected readonly own = cn("inline", LINK_TEXT);
}

/** Text's directives, for a component's `imports`. */
export const TEXT = [
    TextHeading,
    TextParagraph,
    TextLink,
    TextSmall,
    TextLabel,
    TextError,
    TextStrong,
    TextHighlight,
    TextClickable,
] as const;
