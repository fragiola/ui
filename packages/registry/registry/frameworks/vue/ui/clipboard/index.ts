import Control from "./clipboard-control.vue";
import Indicator from "./clipboard-indicator.vue";
import Input from "./clipboard-input.vue";
import Root from "./clipboard-root.vue";
import TemplateSimple from "./clipboard-template-simple.vue";
import Trigger from "./clipboard-trigger.vue";

// Clipboard — a button that copies a text and shows, for a while
// (`timeout`), that it did, in Vue (React's: ui/clipboard.tsx,
// spec/clipboard.md): every part carries `data-copied` (or `data-failed`),
// the Indicator turns its icon into a check, and the Root announces the
// app's `announcement` in a polite live region. Primitives-backed: Fragiola
// Primitives' Clipboard. No family of its own: the field and the Clickable.

export const Clipboard = {
    Root,
    Control,
    Input,
    Trigger,
    Indicator,
    Template: { Simple: TemplateSimple },
};
