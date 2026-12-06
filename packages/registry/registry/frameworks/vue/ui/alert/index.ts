import Actions from "./alert-actions.vue";
import Description from "./alert-description.vue";
import Icon from "./alert-icon.vue";
import Root from "./alert-root.vue";
import Title from "./alert-title.vue";

// Alert — a message that stays in the page, in Vue (React's: ui/alert.tsx).
// No primitive, no family of its own: its box is the control box, so its
// colour is only the palette class it carries (`class="palette-danger"` is a
// red stroke with red text, never a red block). There is no colour variant.

export const Alert = {
    Root,
    Icon,
    Title,
    Description,
    Actions,
};
