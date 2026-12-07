import { GridLayout as GridLayoutPrimitive } from "@fragiola/grid-layout-vue";

// Grid Layout's parts, styled, in Vue (React's: ui/grid-layout/parts.tsx).
// Dragging, resizing, collision and compaction, breakpoints, the keyboard,
// drops from outside and RTL come from @fragiola/grid-layout-vue;
// appearance comes from the `tile` family. Each part wraps the primitive of
// the same name and only adds its member's classes: `as`, the `#render`
// slot, listeners and the rest fall through. `Items` renders no element of
// its own: it is the package's, unchanged (its default slot gets
// `{ item }`, React's children function).
//
// Three pieces the package leaves to the app are parts here too: a card's
// Header, Title and Content. They are plain elements wearing their member,
// what Template.Simple puts in each item.
//
// React's function `className` has no Vue form in the package: style state
// with its `data-*` attributes, or read `state` in the `#render` slot (Root
// and DragPreview do, for a refused drop). The model API
// (createGridLayoutRef, useGridLayoutRef, the compactors, the constraints,
// the composables, the types) is imported from the package, never
// re-exported.

// The committed layout's items, a scoped slot: no element, no style.
const Items = GridLayoutPrimitive.Items;

export { default as Cells } from "./grid-layout-cells.vue";
export { default as Content } from "./grid-layout-content.vue";
export { default as DragHandle } from "./grid-layout-drag-handle.vue";
export { default as DragPreview } from "./grid-layout-drag-preview.vue";
export { default as DragSource } from "./grid-layout-drag-source.vue";
export { default as Header } from "./grid-layout-header.vue";
export { default as Item } from "./grid-layout-item.vue";
export { default as Placeholder } from "./grid-layout-placeholder.vue";
export { default as ResizeHandle } from "./grid-layout-resize-handle.vue";
export { default as Root } from "./grid-layout-root.vue";
export { default as Title } from "./grid-layout-title.vue";
export { Items };
