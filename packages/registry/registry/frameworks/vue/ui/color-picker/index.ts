import Controls from "./color-picker-controls.vue";
import EyeDropperTrigger from "./color-picker-eye-dropper-trigger.vue";
import FormatSelect from "./color-picker-format-select.vue";
import Root from "./color-picker-root.vue";
import TemplateSimple from "./color-picker-template-simple.vue";

// ColorPicker — one colour edited by several controls at once, in Vue
// (React's: ui/color-picker.tsx, spec/color-picker.md): a Root that holds
// the colour and shares it with the Color Area, Wheel, Slider, Field,
// Swatch and Swatch Picker placed inside it. A control with neither a value
// nor a default binds to the picker, so the parts stay in sync. `format`
// (hex, rgb, hsl, hsb) is the picker's state for the channel fields you
// show; `name` submits the colour as hex. It adds no family.

export const ColorPicker = {
    Root,
    FormatSelect,
    EyeDropperTrigger,
    Template: { Simple: TemplateSimple },
};

// What the popover's template builds on.
export const colorPickerParts = { Controls };
