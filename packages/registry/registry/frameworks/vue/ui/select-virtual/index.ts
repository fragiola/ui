import Content from "./select-virtual-content.vue";
import Item from "./select-virtual-item.vue";
import List from "./select-virtual-list.vue";
import Root from "./select-virtual-root.vue";
import Trigger from "./select-virtual-trigger.vue";
import Value from "./select-virtual-value.vue";

// Select Virtual, in Vue (React's: ui/select-virtual.tsx) — a Select of
// thousands of items that renders only the options in view
// (spec/virtual-lists.md). Primitives-backed: Select's twin, the same family
// members in the same places. The Root takes `items`; List's default slot
// renders an Item for each item in view. A virtual list is flat (no groups).

export type { SelectItemData } from "@fragiola/primitives-vue/select-virtual";

export const SelectVirtual = {
    Root,
    Trigger,
    Value,
    Content,
    List,
    Item,
};
