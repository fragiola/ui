import Backdrop from "./drawer-backdrop.vue";
import Body from "./drawer-body.vue";
import Close from "./drawer-close.vue";
import Content from "./drawer-content.vue";
import Description from "./drawer-description.vue";
import Footer from "./drawer-footer.vue";
import Handle from "./drawer-handle.vue";
import Header from "./drawer-header.vue";
import Popup from "./drawer-popup.vue";
import Portal from "./drawer-portal.vue";
import Root from "./drawer-root.vue";
import Title from "./drawer-title.vue";
import Trigger from "./drawer-trigger.vue";
import Viewport from "./drawer-viewport.vue";

// Drawer — an edge-anchored layer with real swipe and snap points, in Vue
// (React's: ui/drawer.tsx, which says why there is no `sheet` and why the
// drawer is not built from createLayerParts). It consumes the `layer` family
// directly; `side` on Viewport and Popup is the anchored edge (physical, the
// inline ones inverted under RTL).

export const Drawer = {
    Root,
    Trigger,
    Portal,
    Backdrop,
    Viewport,
    Popup,
    Handle,
    Content,
    Header,
    Body,
    Footer,
    Title,
    Description,
    Close,
};
