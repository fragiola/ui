import Content from "./tooltip-content.vue";
import Provider from "./tooltip-provider.vue";
import Root from "./tooltip-root.vue";
import Trigger from "./tooltip-trigger.vue";

// Tooltip — a transient text label on hover or focus, in Vue (React's:
// ui/tooltip.tsx). `popup.tooltip`, not `popup.content`: no border, shadow
// or raised surface (named members, never a variant).

export const Tooltip = {
    Provider,
    Root,
    Trigger,
    Content,
};
