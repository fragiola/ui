// The constraints feature's part (`@fragiola/calendar-vue/constraints`), in
// Vue (React's: ui/event-calendar/features/constraints.tsx): a day's
// business hours in its Column. Only this file's part imports the entry.
// The days and slots within business hours carry `data-business-hours`,
// which the `schedule` family reads (the others are dimmed), and a target
// the constraints refuse shows no DragPreview.

export { default as BusinessHours } from "./event-calendar-business-hours.vue";
