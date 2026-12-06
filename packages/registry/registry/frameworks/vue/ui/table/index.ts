import Body from "./table-body.vue";
import Caption from "./table-caption.vue";
import Cell from "./table-cell.vue";
import Footer from "./table-footer.vue";
import Head from "./table-head.vue";
import Header from "./table-header.vue";
import Root from "./table-root.vue";
import Row from "./table-row.vue";

// Table — semantic HTML with palette roles, in Vue (React's: ui/table.tsx).
// No primitive, no family: `line` for the grid, `soft` for the header,
// `contrast` for header text, secondary text in the body.

export const Table = {
    Root,
    Header,
    Body,
    Footer,
    Row,
    Head,
    Cell,
    Caption,
};
