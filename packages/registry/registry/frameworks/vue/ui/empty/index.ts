import Actions from "./empty-actions.vue";
import Description from "./empty-description.vue";
import Header from "./empty-header.vue";
import Icon from "./empty-icon.vue";
import Root from "./empty-root.vue";
import Title from "./empty-title.vue";

// Empty — what a list, a table or a search shows when it has nothing to show
// yet, in Vue (React's: ui/empty.tsx). No primitive, no family of its own:
// the Icon is the Featured Icon, the Title the heading type, the Description
// secondary text, the Actions a row of Clickables you pass. Spacing comes
// from the spacing scale, so the density axis reaches it.

export const Empty = {
    Root,
    Header,
    Icon,
    Title,
    Description,
    Actions,
};
