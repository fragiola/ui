// Splitter's parts, styled, in Vue (React's: ui/splitter/parts.tsx).
// Resizing (pointer, keyboard, double click), collapsing, constraints,
// nesting, RTL and the Window Splitter ARIA come from @fragiola/splitter-vue;
// appearance comes from the `split` family. Each part wraps the primitive of
// the same name and only adds its member's classes: `as`, the `#render`
// slot, `v-model:layout`, the events and every other prop fall through.
//
// React's function `className` (a function of the part's state) has no Vue
// form in the package: style state with its `data-*` attributes
// (`data-dragging:`, `in-data-collapsed:`), or read `state` in the `#render`
// slot. The model API is imported from the package, never re-exported.

export { default as Grip } from "./splitter-grip.vue";
export { default as Group } from "./splitter-group.vue";
export { default as Panel } from "./splitter-panel.vue";
export { default as Separator } from "./splitter-separator.vue";
