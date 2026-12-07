import {
    Cells,
    Content,
    DragHandle,
    DragPreview,
    DragSource,
    Header,
    Item,
    Items,
    Placeholder,
    ResizeHandle,
    Root,
    Title,
} from "./parts";
import { Template } from "./templates";

// Grid Layout — draggable, resizable dashboard grids (collision and
// compaction, responsive breakpoints, the keyboard, items brought in from
// outside, RTL) from @fragiola/grid-layout-vue, styled by the `tile`
// family, in Vue (React's: ui/grid-layout.tsx). A special component: a
// styled layer over a published package, installed with one command.
//
// One export, `GridLayout`: the package's parts under the same names, each
// wearing its `tile` member, plus a card's Header, Title and Content. The
// model, when code drives the grid, is the package's:
//
//   import { useGridLayoutRef } from "@fragiola/grid-layout-vue";
//
// GridLayout.Template.Simple renders a whole dashboard from a layout and an
// item's content; the parts are there for the dashboard that outgrows it.

export const GridLayout = {
    Template,
    Root,
    Cells,
    Items,
    Item,
    Header,
    Title,
    Content,
    DragHandle,
    ResizeHandle,
    Placeholder,
    DragSource,
    DragPreview,
};
