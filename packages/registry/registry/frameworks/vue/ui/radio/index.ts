import RadioGroup from "./radio-group-root.vue";
import Indicator from "./radio-indicator.vue";
import Root from "./radio-root.vue";

// Radio — a checkable circle, in Vue (React's: ui/radio.tsx). The choice
// family's `mark` and `indicator`; Fragiola Primitives' Radio and RadioGroup
// provide the behaviour. RadioGroup is the root directly, not a namespace.

export { RadioGroup };

export const Radio = {
    Root,
    Indicator,
};
