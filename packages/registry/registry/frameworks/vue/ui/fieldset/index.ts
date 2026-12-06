import Legend from "./fieldset-legend.vue";
import Root from "./fieldset-root.vue";

// Fieldset — a group of fields under one name, in Vue (React's:
// ui/fieldset.tsx). Fragiola Primitives' Fieldset provides the behaviour:
// the Legend names the group (`aria-labelledby`), `disabled` reaches every
// field inside it.

export const Fieldset = {
    Root,
    Legend,
};
