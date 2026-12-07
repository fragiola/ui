// The zoom feature (`@fragiola/gantt-vue/zoom`) adds no part, in Vue as in
// React (ui/gantt/features/zoom.tsx): its levels are model state, stepped by
// its commands, or by Ctrl or Cmd and the wheel over the chart. ZoomControl
// is the layer's piece for them: the registry's Button Group of two outline
// Clickables, "Zoom out" and "Zoom in", each disabled at the end of the
// levels. It takes the model (`:model`), so it sits anywhere: a toolbar
// above the chart.

export { default as ZoomControl } from "../gantt-zoom-control.vue";
