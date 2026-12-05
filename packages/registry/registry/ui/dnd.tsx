"use client";

import {
    Draggable,
    DragHandle,
    DragOverlay,
    Droppable,
    Item,
    List,
    Sortable,
    SortableGroup,
    Swappable,
} from "./dnd/parts";
import { Template } from "./dnd/templates";

// Dnd — headless drag and drop (drag sources, drop targets, sortable and
// swappable lists, a drag handle, an overlay; pointer, touch and keyboard;
// RTL) from @fragiola/dnd-react, styled by the `drag` family. A special
// component: a styled layer over a published package, installed with one
// command.
//
// One export, `Dnd`: the package's parts under the same names (Draggable,
// Droppable, Sortable, SortableGroup, Swappable, DragHandle, DragOverlay),
// each wearing its `drag` member on the element it wraps, plus a List and an
// Item for a page that has none of its own. The model API — the helpers
// that apply a move to your state, the strategies, the hooks — is the
// package's:
//
//   import { arrayMove } from "@fragiola/dnd-react/sortable";
//
// Dnd.Template.Simple renders a whole sortable list from items and a
// reorder callback; the parts are there for the arrangement that outgrows
// it.
//
// See the parts for what each one adds, and families/drag.ts for why it
// looks the way it does.

export const Dnd = {
    Template,
    Draggable,
    Droppable,
    Sortable,
    SortableGroup,
    Swappable,
    DragHandle,
    DragOverlay,
    List,
    Item,
};
