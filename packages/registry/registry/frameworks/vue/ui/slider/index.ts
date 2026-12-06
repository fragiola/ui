import Control from "./slider-control.vue";
import Indicator from "./slider-indicator.vue";
import Label from "./slider-label.vue";
import Root from "./slider-root.vue";
import Thumb from "./slider-thumb.vue";
import Track from "./slider-track.vue";
import Value from "./slider-value.vue";

// Slider — a field control that is not a text input, in Vue (React's:
// ui/slider.tsx, the thesis test of the control/body rule): no border,
// background, height or focus box of its own; all of that comes from
// `field.row` when it sits in a Field. The `track` family is Progress's.

export const Slider = {
    Root,
    Label,
    Value,
    Control,
    Track,
    Indicator,
    Thumb,
};
