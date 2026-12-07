import {
    GridLayoutCells,
    GridLayoutContent,
    GridLayoutDragHandle,
    GridLayoutDragPreview,
    GridLayoutDragSource,
    GridLayoutHeader,
    GridLayoutItem,
    GridLayoutItems,
    GridLayoutPlaceholder,
    GridLayoutResizeHandle,
    GridLayoutRoot,
    GridLayoutTitle,
} from "#/ui/grid-layout/parts";
import { GridLayoutTemplateSimple } from "#/ui/grid-layout/templates";

// GridLayout — draggable, resizable dashboard grids (collision and
// compaction, responsive breakpoints, the keyboard, items brought in from
// outside, RTL) from @fragiola/grid-layout-angular, styled by the `tile`
// family, in Angular (React's: ui/grid-layout.tsx). A special component: a
// styled layer over a published package, installed with one command.
//
// One export, `GRID_LAYOUT`, for a component's `imports`: the package's
// parts under the same names (Root, Cells, Items, Item, DragHandle,
// ResizeHandle, Placeholder, DragSource, DragPreview — `fuiGridLayoutRoot`…),
// each wearing its `tile` member, plus a card's Header, Title and Content.
// The model, when code drives the grid, is the package's:
//
//   import { createGridLayoutRef } from "@fragiola/grid-layout-angular";
//
// GridLayoutTemplateSimple (`fuiGridLayoutTemplateSimple`) renders a whole
// dashboard from a layout and an item's content; the parts are there for
// the dashboard that outgrows it.
//
// See the parts for what each one adds, and families/tile.ts for why it
// looks the way it does.

export const GRID_LAYOUT = [
    GridLayoutTemplateSimple,
    GridLayoutRoot,
    GridLayoutCells,
    GridLayoutItems,
    GridLayoutItem,
    GridLayoutHeader,
    GridLayoutTitle,
    GridLayoutContent,
    GridLayoutDragHandle,
    GridLayoutResizeHandle,
    GridLayoutPlaceholder,
    GridLayoutDragSource,
    GridLayoutDragPreview,
] as const;
