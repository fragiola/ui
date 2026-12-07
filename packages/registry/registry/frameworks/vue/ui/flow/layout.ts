// Pieces the package leaves to the app, as parts, in Vue (React's:
// ui/flow/layout.tsx): a sub-flow's Group (the package's Node wearing the
// group's member: no element marks a parent node, so the app picks the part
// for the node it draws as a group), its GroupLabel, and a Panel over the
// canvas. EdgeHit (an edge's hit area) is with the parts (./parts.ts), as in
// React.

export { default as Group } from "./flow-group.vue";
export { default as GroupLabel } from "./flow-group-label.vue";
export { default as Panel } from "./flow-panel.vue";
