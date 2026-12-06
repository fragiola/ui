import Content from "./pagination-content.vue";
import Ellipsis from "./pagination-ellipsis.vue";
import Item from "./pagination-item.vue";
import Link from "./pagination-link.vue";
import Next from "./pagination-next.vue";
import Previous from "./pagination-previous.vue";
import Root from "./pagination-root.vue";

// Pagination — a strip of links where one is the current page, in Vue
// (React's: ui/pagination.tsx). No primitive: semantic HTML plus Clickable,
// every clickable part a Clickable.Link. It ships no page computation:
// which pages to render is the consumer's decision.

export const Pagination = {
    Root,
    Content,
    Item,
    Link,
    Previous,
    Next,
    Ellipsis,
};
