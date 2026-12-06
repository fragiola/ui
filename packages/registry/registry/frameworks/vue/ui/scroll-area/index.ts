import Content from "./scroll-area-content.vue";
import Corner from "./scroll-area-corner.vue";
import Root from "./scroll-area-root.vue";
import Scrollbar from "./scroll-area-scrollbar.vue";
import TemplateSimple from "./scroll-area-template-simple.vue";
import Viewport from "./scroll-area-viewport.vue";

// Scroll Area — a box that scrolls natively (keyboard, wheel, touch, find in
// page) with thin scrollbars of its own, in Vue (React's:
// ui/scroll-area.tsx). The look composes the foundation: the viewport's ring
// inside (`focusInset`), the thumb a `rail` pill. `ScrollArea.Template.Simple`
// is the common box.

export const ScrollArea = {
    Root,
    Viewport,
    Content,
    Scrollbar,
    Corner,
    Template: { Simple: TemplateSimple },
};
