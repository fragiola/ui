import Close from "./popover-close.vue";
import Content from "./popover-content.vue";
import Description from "./popover-description.vue";
import Root from "./popover-root.vue";
import Title from "./popover-title.vue";
import Trigger from "./popover-trigger.vue";

// Popover — a floating surface positioned against a trigger, in Vue
// (React's: ui/popover.tsx, which says why it is `popup.content` and not
// `layer.panel`). Title wears Text.Heading (h2), Description Text.Paragraph,
// both keeping the primitive's a11y wiring.

export const Popover = {
    Root,
    Trigger,
    Content,
    Title,
    Description,
    Close,
};
