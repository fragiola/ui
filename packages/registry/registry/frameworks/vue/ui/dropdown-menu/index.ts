import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import { createMenuParts } from "#/families/menu/parts";
import Content from "./dropdown-menu-content.vue";
import Root from "./dropdown-menu-root.vue";
import SubContent from "./dropdown-menu-sub-content.vue";
import Trigger from "./dropdown-menu-trigger.vue";

// Dropdown Menu, in Vue (React's: ui/dropdown-menu.tsx): a menu of actions
// opened by a button. It declares only Root, Trigger, Content and
// SubContent; every other part comes from the menu parts factory. Tone is a
// palette class (`class="palette-danger"`), never a prop.
const parts = createMenuParts(MenuPrimitive);

export const DropdownMenu = {
    ...parts,
    Root,
    Trigger,
    Content,
    SubContent,
};
