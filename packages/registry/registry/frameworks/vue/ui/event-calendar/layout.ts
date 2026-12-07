// Pieces the package leaves to the app, as parts, in Vue (React's:
// ui/event-calendar/layout.tsx): what a day, an event, the time axis and a
// list day show around the package's elements (a day's header and number,
// an event's title and time, the all-day label, the box of the slot rows
// and the columns, a list day's heading, an empty list) and a "+N more"
// that opens a Popover of the registry's. They render what they are given:
// titles and dates are the app's data.

export { default as AllDayLabel } from "./event-calendar-all-day-label.vue";
export { default as Body } from "./event-calendar-body.vue";
export { default as DayHeader } from "./event-calendar-day-header.vue";
export { default as DayNumber } from "./event-calendar-day-number.vue";
export { default as Empty } from "./event-calendar-empty.vue";
export { default as EventTime } from "./event-calendar-event-time.vue";
export { default as EventTitle } from "./event-calendar-event-title.vue";
export { default as ListHeading } from "./event-calendar-list-heading.vue";
export { default as MorePopover } from "./event-calendar-more-popover.vue";
