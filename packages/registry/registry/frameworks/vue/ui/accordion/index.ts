import Content from "./accordion-content.vue";
import Header from "./accordion-header.vue";
import Item from "./accordion-item.vue";
import Panel from "./accordion-panel.vue";
import Root from "./accordion-root.vue";
import Trigger from "./accordion-trigger.vue";

// Accordion — a group of expand/collapse items with coordination, in Vue
// (React's: ui/accordion.tsx). It composes the `disclosure` family (trigger,
// panel, content) and declares only Root, Item and Header, the coordination
// points. `open-multiple` (behaviour, not style) decides whether one or many
// items open at a time: many by default.

export const Accordion = {
    Root,
    Item,
    Header,
    Trigger,
    Panel,
    Content,
};
