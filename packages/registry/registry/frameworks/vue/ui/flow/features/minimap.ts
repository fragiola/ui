// The minimap's parts, styled, in Vue (React's: ui/flow/features/minimap.tsx;
// `minimap()` in the Root's features): each wraps the package's
// `/minimap` entry, so a flow without a minimap ships none of it. MiniMap
// draws a MiniMapNode per node and the MiniMapMask unless its default slot
// draws its own — these styled ones.

export { default as MiniMap } from "../flow-minimap.vue";
export { default as MiniMapMask } from "../flow-minimap-mask.vue";
export { default as MiniMapNode } from "../flow-minimap-node.vue";
