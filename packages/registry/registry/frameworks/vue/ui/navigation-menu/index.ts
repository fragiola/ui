import Arrow from "./navigation-menu-arrow.vue";
import Backdrop from "./navigation-menu-backdrop.vue";
import Content from "./navigation-menu-content.vue";
import Item from "./navigation-menu-item.vue";
import Link from "./navigation-menu-link.vue";
import List from "./navigation-menu-list.vue";
import Popup from "./navigation-menu-popup.vue";
import Portal from "./navigation-menu-portal.vue";
import Positioner from "./navigation-menu-positioner.vue";
import Root from "./navigation-menu-root.vue";
import Trigger from "./navigation-menu-trigger.vue";
import Viewport from "./navigation-menu-viewport.vue";

// NavigationMenu — a strip of triggers, each opening a morphing popup whose
// viewport resizes between items, in Vue (React's: ui/navigation-menu.tsx).
// The popup is `popup.content`; Link wears Text.Link. Content layout (grids
// of links) is the consumer's: these are the parts, not a layout.

export const NavigationMenu = {
    Root,
    List,
    Item,
    Trigger,
    Content,
    Link,
    Portal,
    Positioner,
    Popup,
    Viewport,
    Arrow,
    Backdrop,
};
