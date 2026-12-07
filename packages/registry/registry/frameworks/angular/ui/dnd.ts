import {
    DndDraggable,
    DndDragHandle,
    DndDragOverlay,
    DndDroppable,
    DndItem,
    DndList,
    DndSortable,
    DndSortableGroup,
    DndSwappable,
} from "#/ui/dnd/parts";
import { DndTemplateSimple } from "#/ui/dnd/templates";

// Dnd — headless drag and drop (drag sources, drop targets, sortable and
// swappable lists, a drag handle, an overlay; pointer, touch and keyboard;
// RTL) from @fragiola/dnd-angular, styled by the `drag` family, in Angular
// (React's: ui/dnd.tsx). A special component: a styled layer over a
// published package, installed with one command.
//
// One export, `DND`: the package's parts under the same names, each a
// directive on the consumer's element named after its member (Dnd.Draggable
// → DndDraggable, `[fuiDndDraggable]`; Droppable, Sortable, SortableGroup,
// Swappable, DragHandle, DragOverlay), each wearing its `drag` member, plus a
// List and an Item for a page that has none of its own. The model API — the
// helpers that apply a move to your state, the strategies, the injection
// functions — is the package's:
//
//   import { arrayMove } from "@fragiola/dnd-angular/sortable";
//
// DndTemplateSimple (React's Dnd.Template.Simple) renders a whole sortable
// list from items and a `(reorder)` event; the parts are there for the
// arrangement that outgrows it. The array is imported through `#/ui/…`,
// never a relative path: Angular's compiler writes an example's import of a
// part from the module the array names it through, which must export the
// part.
//
// See the parts for what each one adds, and families/drag.ts for why it
// looks the way it does.

export const DND = [
    DndTemplateSimple,
    DndDraggable,
    DndDroppable,
    DndSortable,
    DndSortableGroup,
    DndSwappable,
    DndDragHandle,
    DndDragOverlay,
    DndList,
    DndItem,
] as const;
