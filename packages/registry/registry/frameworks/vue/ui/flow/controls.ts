// The viewport's buttons, in Vue (React's: ui/flow/controls.tsx), composed
// from the registry: Controls is a vertical Button Group, raised over the
// canvas, and each button an icon Clickable (`variant="icon"`, square,
// small) rendered by the package's primitive — its action, its `disabled`
// while the engine refuses it (`data-disabled`) and the lock's
// `aria-pressed` are the package's. Each has an icon and an English name
// unless given content or an `aria-label` of the app's (the package writes
// no text). An `as` or a `#render` of the app's replaces the Clickable.

export { default as Controls } from "./flow-controls.vue";
export { default as FitView } from "./flow-fit-view.vue";
export { default as ToggleInteractive } from "./flow-toggle-interactive.vue";
export { default as ZoomIn } from "./flow-zoom-in.vue";
export { default as ZoomOut } from "./flow-zoom-out.vue";
