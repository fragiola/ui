import { tv } from "tailwind-variants";

// Badge's fill, the same `tv` as React's (atoms/badge/index.tsx says why its
// one axis is a fill strategy, not a colour, and why soft and outline take
// `accent` while solid takes `contrast`). badge-root.vue imports it from
// here; index.ts re-exports it.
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
