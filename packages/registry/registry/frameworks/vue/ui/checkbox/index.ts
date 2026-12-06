import Indicator from "./checkbox-indicator.vue";
import Root from "./checkbox-root.vue";

// Checkbox — a checkable box, in Vue (React's: ui/checkbox.tsx). The choice
// family's `mark` (the box) and `indicator` (the check); Fragiola
// Primitives' Checkbox provides the behaviour (checked, unchecked,
// indeterminate, keyboard, ARIA). No size variant, no tone prop: tone is a
// palette class.

export const Checkbox = {
    Root,
    Indicator,
};
