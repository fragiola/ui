import { Listbox } from "#/ui/listbox";
import Root from "./listbox-virtual-root.vue";

// Listbox Virtual, in Vue (React's: ui/listbox-virtual.tsx): a Listbox of
// thousands of options that renders only the ones in view; the keys, the
// typeahead, the ranges and the form value still reach every option. It is
// Listbox's twin: the Root is `menu.list` and the options are
// `Listbox.Item`, so the two look the same.

export type { ListboxVirtualItem } from "@fragiola/primitives-vue/listbox-virtual";

export const ListboxVirtual = {
    Root,
    Item: Listbox.Item,
};
