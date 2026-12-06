import Content from "./cascade-select-content.vue";
import Item from "./cascade-select-item.vue";
import Level from "./cascade-select-level.vue";
import Root from "./cascade-select-root.vue";
import TemplateSimple from "./cascade-select-template-simple.vue";
import Trigger from "./cascade-select-trigger.vue";
import Value from "./cascade-select-value.vue";

// Cascade Select, in Vue (React's: ui/cascade-select.tsx) — one path through
// a tree of options from a button whose popup shows one list per level, side
// by side. Primitives-backed, Select's recombination (field + popup + menu).
// `CascadeSelect.Template.Simple` is the common select.

export type { CascadeItem } from "@fragiola/primitives-vue/cascade-select";

export const CascadeSelect = {
    Root,
    Trigger,
    Value,
    Content,
    Level,
    Item,
    Template: { Simple: TemplateSimple },
};
