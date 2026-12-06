import Group from "./listbox-group.vue";
import GroupLabel from "./listbox-group-label.vue";
import Item from "./listbox-item.vue";
import Root from "./listbox-root.vue";
import Separator from "./listbox-separator.vue";

// Listbox, in Vue (React's: ui/listbox.tsx): a list of options that stays on
// the page, for one value or several (the APG listbox). Primitives-backed:
// Fragiola Primitives' Listbox. It composes the menu family: Root
// `menu.list`, Item `menu.option` with its check, GroupLabel `menu.label`,
// Separator `menu.separator`. It submits, resets and validates in a form
// (`name`).

export const Listbox = {
    Root,
    Item,
    Group,
    GroupLabel,
    Separator,
};
