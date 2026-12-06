import ColorSwatch from "./color-swatch-tile.vue";

// ColorSwatch — a colour shown as a tile, in Vue (React's:
// ui/color-swatch.tsx, spec/color-swatch.md), its transparency over a
// checkerboard. An image to assistive technologies (`role="img"`): name it
// (`aria-label="Ocean"`), else its name is the colour's CSS text. Inside a
// ColorPicker, a swatch without a `color` shows the picker's colour. One
// part, no namespace: resize it with a class (`size-6`, `size-full`).

export type { Color } from "@fragiola/primitives-vue/color-swatch";
export { ColorSwatch };
