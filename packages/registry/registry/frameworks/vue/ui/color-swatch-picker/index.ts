import Item from "./color-swatch-picker-item.vue";
import Root from "./color-swatch-picker-root.vue";
import TemplateSimple from "./color-swatch-picker-template-simple.vue";

// ColorSwatchPicker — one colour of a palette of swatches, in Vue (React's:
// ui/color-swatch-picker.tsx, spec/color-swatch-picker.md): a `listbox`
// whose options take the focus (roving), the arrows moving along a row and
// between the rows, Space or Enter choosing; RTL swaps Left and Right.
// Inside a ColorPicker, a picker without a value of its own binds to the
// picker's colour. The look is the `color` family's; the chosen option's
// `data-checked` draws the foundation's `checked` ring.

export const ColorSwatchPicker = {
    Root,
    Item,
    Template: { Simple: TemplateSimple },
};
