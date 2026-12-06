import Root from "./button-group-root.vue";
import Separator from "./button-group-separator.vue";

// Button Group — Clickables joined into one row, in Vue (React's:
// ui/button-group.tsx, which says how the join stays logical in RTL). No
// primitive, no family: each button keeps its own look, focus ring, palette
// and tab stop. A row of tools that is one tab stop is a Toolbar.
//
//   Root       the row (`orientation`: horizontal, or vertical)
//   Separator  a `line` rule between two solid buttons

export const ButtonGroup = {
    Root,
    Separator,
};
