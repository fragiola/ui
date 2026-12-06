import Label from "./color-slider-label.vue";
import Output from "./color-slider-output.vue";
import Root from "./color-slider-root.vue";
import TemplateSimple from "./color-slider-template-simple.vue";
import Thumb from "./color-slider-thumb.vue";
import Track from "./color-slider-track.vue";

// ColorSlider — one channel of a colour (hue, alpha, a red or a lightness)
// on a track drawn in that channel's gradient, in Vue (React's:
// ui/color-slider.tsx, spec/color-slider.md): the thumb is an APG slider
// over the channel's range, RTL runs it from the right. Inside a
// ColorPicker, a slider without a value of its own binds to the picker's
// colour. The look is the `color` family's.

export const ColorSlider = {
    Root,
    Label,
    Output,
    Track,
    Thumb,
    Template: { Simple: TemplateSimple },
};
