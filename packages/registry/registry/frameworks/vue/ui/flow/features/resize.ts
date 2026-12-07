// The node resizer's parts, styled, in Vue (React's:
// ui/flow/features/resize.tsx; `resize()` in the Root's features): each
// wraps the package's `/resize` entry, so a flow that resizes nothing ships
// none of it. NodeResizer draws a ResizeHandle at each corner and side
// unless its default slot draws its own — these styled ones.

export { default as NodeResizer } from "../flow-node-resizer.vue";
export { default as ResizeHandle } from "../flow-resize-handle.vue";
