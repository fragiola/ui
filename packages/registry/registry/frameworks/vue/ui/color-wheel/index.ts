import Root from "./color-wheel-root.vue";
import TemplateSimple from "./color-wheel-template-simple.vue";
import Thumb from "./color-wheel-thumb.vue";
import Track from "./color-wheel-track.vue";

// ColorWheel — a colour's hue on a ring, in Vue (React's: ui/color-wheel.tsx,
// spec/color-wheel.md): the thumb is an APG slider over 0–360°, a press on
// the ring moves it there and drags it, the arrows step it (wrapping).
// Inside a ColorPicker, a wheel without a value of its own binds to the
// picker's colour. The look is the `color` family's.

export const ColorWheel = {
    Root,
    Track,
    Thumb,
    Template: { Simple: TemplateSimple },
};
