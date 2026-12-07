// The drag feature's parts (`@fragiola/gantt-vue/drag`), in Vue (React's:
// ui/gantt/features/bar-drag.tsx): the handles a bar renders and the preview
// of the candidate span. Only these parts import the entry, so a chart that
// never drags does not ship them. The bar itself is moved by a press on it,
// or by the keyboard (Space on a focused timeline cell, then the arrows).

export { default as DragPreview } from "../gantt-drag-preview.vue";
export { default as ProgressHandle } from "../gantt-progress-handle.vue";
export { default as ResizeHandle } from "../gantt-resize-handle.vue";
