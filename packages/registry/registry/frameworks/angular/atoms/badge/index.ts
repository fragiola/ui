import { computed, Directive, input } from "@angular/core";
import { tv } from "tailwind-variants";
import { cn } from "#/lib/cn";

// Badge — a small status indicator, in Angular (React's:
// atoms/badge/index.tsx, which says why there is no tone prop). A directive
// on the consumer's own element: `<span fuiBadge variant="solid">`. One axis
// (variant: soft / solid / outline), none of which is colour: tone is a
// palette class from outside (`class="palette-danger"`), merged through cn().
//
// Text role follows the contract: `contrast` is content on a background YOU
// painted with base (solid); `accent` is content on soft or on a foreign
// background (soft, outline).

export const badge = tv({
    base: `
        inline-flex items-center rounded-pill border px-2.5 py-0.5
        text-xs font-medium transition-colors
        [&_svg:not([class*='size-'])]:size-icon-xs
    `,
    variants: {
        variant: {
            soft: "bg-palette-soft text-palette-accent border-transparent",
            solid: "bg-palette-base text-palette-contrast border-transparent",
            outline: "bg-transparent text-palette-accent border-palette-line",
        },
    },
    defaultVariants: {
        variant: "soft",
    },
});

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiBadge]",
    host: { "data-slot": "badge", "[class]": "classes()" },
})
export class Badge {
    readonly variant = input<"soft" | "solid" | "outline">();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(badge({ variant: this.variant() }), this.userClass()),
    );
}
