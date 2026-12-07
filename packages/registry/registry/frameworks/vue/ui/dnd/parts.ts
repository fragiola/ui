// DnD's parts, styled, in Vue (React's: ui/dnd/parts.tsx). Dragging by
// pointer and keyboard, sorting, swapping, drop targets, the overlay,
// auto-scroll and RTL come from @fragiola/dnd-vue; appearance comes from the
// `drag` family. Each part wraps the package's component of the same name,
// imported from its own entry (`/draggable`, `/droppable`, `/sortable`,
// `/swappable`; the overlay from the root), and only adds its member's
// classes: `as`, the options, the listeners (`@drag-start`, `@drop`,
// `@sort-end`, `@swap`, …) and any other attribute fall through untouched,
// and the default slot keeps its state (`v-slot="{ state }"`), which is
// where a class that depends on the state goes (React's function
// `className`).
//
// The package's components render no element of their own: each adds its
// behaviour to the one element it wraps (its default slot's single child),
// so the classes land on that element — the look travels with it, merged
// with its own class. For the same reason they set no `data-slot`: the
// element keeps its own (a registry Button's, an Item's), which other code
// reads, and the package's `data-dnd-part` names the part. Two parts add an
// element only when the app gives none: DragHandle draws a grip button, and
// DragOverlay its box (the package's `div`).
//
// Two pieces the package leaves to the app are parts here too: a List and an
// Item, plain elements wearing their member — what Template.Simple sorts.
//
// The model API (arrayMove, moveBetween, swapItems, the strategies,
// autoScroll, the composables, useDragMonitor, createDragSpace, the types)
// is not re-exported: it is imported from the package, the single source for
// it.

export { default as DragHandle } from "./dnd-drag-handle.vue";
export { default as DragOverlay } from "./dnd-drag-overlay.vue";
export { default as Draggable } from "./dnd-draggable.vue";
export { default as Droppable } from "./dnd-droppable.vue";
export { default as Item } from "./dnd-item.vue";
export { default as List } from "./dnd-list.vue";
export { default as Sortable } from "./dnd-sortable.vue";
export { default as SortableGroup } from "./dnd-sortable-group.vue";
export { default as Swappable } from "./dnd-swappable.vue";
