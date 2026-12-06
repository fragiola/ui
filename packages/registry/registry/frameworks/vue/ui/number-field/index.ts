import Decrement from "./number-field-decrement.vue";
import Group from "./number-field-group.vue";
import Increment from "./number-field-increment.vue";
import Input from "./number-field-input.vue";
import Root from "./number-field-root.vue";
import ScrubArea from "./number-field-scrub-area.vue";
import ScrubAreaCursor from "./number-field-scrub-area-cursor.vue";

// NumberField — a number typed, stepped or scrubbed, in Vue (React's:
// ui/number-field.tsx, which lists the keys). Fragiola Primitives' NumberField
// provides the behaviour; the box is the Group (`field.row`), the control
// only its middle, the steppers field addons on either side.

export const NumberField = {
    Root,
    Group,
    Input,
    Decrement,
    Increment,
    ScrubArea,
    ScrubAreaCursor,
};
