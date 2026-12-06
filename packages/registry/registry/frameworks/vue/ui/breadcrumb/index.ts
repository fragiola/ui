import Ellipsis from "./breadcrumb-ellipsis.vue";
import Item from "./breadcrumb-item.vue";
import Link from "./breadcrumb-link.vue";
import List from "./breadcrumb-list.vue";
import Page from "./breadcrumb-page.vue";
import Root from "./breadcrumb-root.vue";
import Separator from "./breadcrumb-separator.vue";

// Breadcrumb — a navigation trail, in Vue (React's: ui/breadcrumb.tsx): a
// <nav> with an ordered list, the last step the current page
// (aria-current="page"). A component, not a style family: separator and
// truncation are composition, not variation.

export const Breadcrumb = {
    Root,
    List,
    Item,
    Link,
    Page,
    Separator,
    Ellipsis,
};
