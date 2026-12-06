import Content from "./collapsible-content.vue";
import Panel from "./collapsible-panel.vue";
import Root from "./collapsible-root.vue";
import Trigger from "./collapsible-trigger.vue";

// Collapsible — a single expand/collapse section, in Vue (React's:
// ui/collapsible.tsx). It composes the `disclosure` family (trigger, panel,
// content) and declares only Root, the coordination point of one section;
// an accordion is a group of them with coordination.

export const Collapsible = {
    Root,
    Trigger,
    Panel,
    Content,
};
