import Input from "./password-input-input.vue";
import Root from "./password-input-root.vue";
import VisibilityTrigger from "./password-input-visibility-trigger.vue";

// PasswordInput — a password with a button that shows and hides it, in Vue
// (React's: ui/password-input.tsx). Primitives-backed: Fragiola Primitives'
// PasswordInput hides the text again on submit and reset, keeps the
// selection when the type changes and the focus on a press. The control is
// only its middle: it goes in a Field.Row, which draws the box.

export const PasswordInput = {
    Root,
    Input,
    VisibilityTrigger,
};
