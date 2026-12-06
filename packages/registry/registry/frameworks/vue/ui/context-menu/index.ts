import { ContextMenu as ContextMenuPrimitive } from "@fragiola/primitives-vue/context-menu";
import { createMenuParts } from "#/families/menu/parts";
import Content from "./context-menu-content.vue";
import Root from "./context-menu-root.vue";
import SubContent from "./context-menu-sub-content.vue";
import Trigger from "./context-menu-trigger.vue";

// Context Menu, in Vue (React's: ui/context-menu.tsx): a menu opened from an
// area by right-click or long press. The same factory and members as the
// dropdown menu, injected with the ContextMenu namespace; it declares only
// Root, Trigger, Content and SubContent.
const parts = createMenuParts(ContextMenuPrimitive);

export const ContextMenu = {
    ...parts,
    Root,
    Trigger,
    Content,
    SubContent,
};
