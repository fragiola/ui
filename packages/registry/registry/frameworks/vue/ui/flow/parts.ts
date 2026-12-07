import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Flow's parts, styled, in Vue (React's: ui/flow/parts.tsx). The model, the
// commands, the engine (pan, zoom, the measuring, the paths) and the
// features (selection, drag, connection, reconnection, sub-flows, keyboard,
// resize, minimap) come from @fragiola/flow-vue; appearance comes from the
// `graph` family. Each part wraps the primitive of the same name and only
// adds its member's classes — `as`, the `#render` slot, the default slot,
// listeners, `v-model:*` and the rest pass through untouched.
//
// Vue normalizes `class` before a component sees it, so a part's class is
// a value, never a function of its state: the state is the slots' (the
// default slot's `{ state }`, the `#render` slot's) and the data-*
// attributes' the family reads. The one state the layer reads itself — a
// refused connection on Handle and ConnectionLine — is read in the
// package's `render` slot.
//
// The package writes no text and sets no role, and neither do these parts
// but where a name is the only reading (the root and a node are groups,
// named by the app). The controls are in ./controls.ts, the features' parts
// in ./features, the layer's own pieces (Group, GroupLabel, Panel, EdgeHit)
// in ./layout.ts.
//
// The model API (createFlowModel, createFlowRef, useFlow, the features, the
// composables, the path helpers, the types) is not re-exported: it is
// imported from the package, the single source for it.

// A part's class: the member's classes in front of the consumer's, and cn
// lets the consumer's win — how every part here merges them, for a part of
// the app's that wears a member too.
function withClass(base: string, className?: HTMLAttributes["class"]): string {
    return cn(base, className);
}

export { default as Background } from "./flow-background.vue";
export { default as ConnectionLine } from "./flow-connection-line.vue";
export { default as Edge } from "./flow-edge.vue";
export { default as EdgeHit } from "./flow-edge-hit.vue";
export { default as EdgeLabel } from "./flow-edge-label.vue";
export { default as EdgePath } from "./flow-edge-path.vue";
export { default as EdgeToolbar } from "./flow-edge-toolbar.vue";
export { default as Edges } from "./flow-edges.vue";
export { default as Handle } from "./flow-handle.vue";
export { default as Node } from "./flow-node.vue";
export { default as NodeToolbar } from "./flow-node-toolbar.vue";
export { default as Nodes } from "./flow-nodes.vue";
export { default as NodesSelection } from "./flow-nodes-selection.vue";
export { default as ReconnectAnchor } from "./flow-reconnect-anchor.vue";
export { default as Root } from "./flow-root.vue";
export { default as SelectionBox } from "./flow-selection-box.vue";
export { default as Viewport } from "./flow-viewport.vue";
export { withClass };
