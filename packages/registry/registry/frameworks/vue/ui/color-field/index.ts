import Input from "./color-field-input.vue";
import Root from "./color-field-root.vue";

// ColorField — a colour typed as text, in Vue (React's: ui/color-field.tsx,
// spec/color-field.md): a hex value committed on Enter or blur, ArrowUp and
// ArrowDown stepping it; with `channel` it edits one channel as a
// spinbutton. Inside a ColorPicker, a field without a value of its own binds
// to the picker's colour. The control is only its middle (rule 3): it goes
// in a `Field.Row`, which draws the box.

export const ColorField = {
    Root,
    Input,
};
