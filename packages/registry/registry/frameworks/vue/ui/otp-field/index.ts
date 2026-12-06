import Input from "./otp-field-input.vue";
import Root from "./otp-field-root.vue";
import Separator from "./otp-field-separator.vue";

// OTPField — a one-time code, one character per slot, in Vue (React's:
// ui/otp-field.tsx). Each slot composes the field's box and adds no style of
// its own; the Separator is Fragiola Primitives' Separator, vertical.

export const OTPField = {
    Root,
    Input,
    Separator,
};
