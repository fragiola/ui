import Action from "./card-action.vue";
import Content from "./card-content.vue";
import Description from "./card-description.vue";
import Footer from "./card-footer.vue";
import Header from "./card-header.vue";
import Root from "./card-root.vue";
import Title from "./card-title.vue";

// Card — a group of content that stands on the floor, in Vue (React's:
// ui/card.tsx). No primitive, no family of its own: the box is the raised
// tier. A colour is a palette, never a variant.
//   Root         the raised box, a column
//   Header       the title and description, with the Action beside them
//   Title        Text.Heading (h3)
//   Description  secondary text
//   Action       at the header's inline end, over both rows
//   Content      the body
//   Footer       a row of actions

export const Card = {
    Root,
    Header,
    Title,
    Description,
    Action,
    Content,
    Footer,
};
