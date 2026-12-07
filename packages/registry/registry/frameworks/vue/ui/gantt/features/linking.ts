// The linking feature's parts (`@fragiola/gantt-vue/linking`), in Vue
// (React's: ui/gantt/features/linking.tsx): the handles a bar renders to
// draw a link from either end of its task, and the link being drawn. Only
// these parts import the entry. Enter on a focused timeline cell links by
// keyboard.

export { default as LinkHandle } from "../gantt-link-handle.vue";
export { default as LinkPreview } from "../gantt-link-preview.vue";
