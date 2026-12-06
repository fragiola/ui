import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import { createMenuParts } from "#/families/menu/parts";
import Content from "./menubar-content.vue";
import Menu from "./menubar-menu.vue";
import Root from "./menubar-root.vue";
import SubContent from "./menubar-sub-content.vue";
import Trigger from "./menubar-trigger.vue";

// Menubar, in Vue (React's: ui/menubar.tsx): an application's "File, Edit,
// View", one tab stop whose items each open a menu (the APG menubar). Its
// menus are ordinary menus: everything below a Trigger comes from the menu
// parts factory, injected with the Menu namespace. The bar's own parts are
// Root (a panel), Menu, Trigger (`menu.barItem`) and Content.
const parts = createMenuParts(MenuPrimitive);

export const Menubar = {
    ...parts,
    Root,
    Menu,
    Trigger,
    Content,
    SubContent,
};
