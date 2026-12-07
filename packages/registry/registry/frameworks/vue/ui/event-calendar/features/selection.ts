// The selection feature's part (`@fragiola/calendar-vue/selection`), in Vue
// (React's: ui/event-calendar/features/selection.tsx): the highlight of the
// range selected, laid out as an event in a Column, a Week or the
// AllDayRow. Only this file's part imports the entry, so a calendar that
// never selects does not ship it.

export { default as Selection } from "./event-calendar-selection.vue";
