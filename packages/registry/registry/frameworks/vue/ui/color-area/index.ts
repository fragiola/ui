import Input from "./color-area-input.vue";
import Root from "./color-area-root.vue";
import TemplateSimple from "./color-area-template-simple.vue";
import Thumb from "./color-area-thumb.vue";

// ColorArea — two channels of a colour at once (saturation and brightness by
// default) on a 2D area, in Vue (React's: ui/color-area.tsx,
// spec/color-area.md): two APG sliders, one hidden range input per axis
// inside the thumb. Inside a ColorPicker, an area without a value of its own
// binds to the picker's colour. The look is the `color` family's.

export const ColorArea = {
    Root,
    Thumb,
    Input,
    Template: { Simple: TemplateSimple },
};
