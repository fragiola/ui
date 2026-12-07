import { Calendar as CalendarPrimitive } from "@fragiola/calendar-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// The event calendar's parts, styled, in Vue (React's:
// ui/event-calendar/parts.tsx). The model, the commands, the engine (the
// roving focus, the pointer and keyboard gestures, the measuring) and the
// features come from @fragiola/calendar-vue; appearance comes from the
// `schedule` family. Each part wraps the primitive of the same name and
// only adds its member's classes: `as`, the `#render` slot, listeners and
// the rest pass through untouched.
//
// React's `className` may be a function of the part's state (an event's
// palette); a Vue `class` is static (Vue normalises it), so a class from the
// state goes where the package puts the state: the `#render` slot, whose
// `props` already hold the member's classes —
//
//   <EventCalendar.Segment :segment="segment">
//       <template #render="{ props, state, children }">
//           <div v-bind="props" :class="paletteOf(state.calendarId)">
//               <component :is="children" />
//           </div>
//       </template>
//   </EventCalendar.Segment>
//
// The package writes no text, and neither do these parts: a title, a date
// or a count is data the app renders (the layer's pieces in ./layout.ts
// help). The navigation is in ./controls.ts, the features' parts in
// ./features.
//
// The parts that render no element (Weeks, Days, SlotRows, Slots,
// ListDays) are the package's own: their slot is called per entity, and a
// wrapper would add nothing but a render.
//
// The model API (createCalendarModel, createCalendarRef, the features, the
// composables, the date helpers, the types) is not re-exported: it is
// imported from the package, the single source for it.

/**
 * The member's classes in front of the consumer's: cn lets the consumer's
 * win (a palette class the app gives an event replaces none of the
 * member's).
 */
function withClass(base: string, className: HTMLAttributes["class"]): string {
    return cn(base, className);
}

// A month's rows: the default slot (`{ week }`) renders a Week per row.
const Weeks = CalendarPrimitive.Weeks;

// The days of the enclosing row: after a WeekNumber or the all-day row's
// label, its default slot (`{ day, week }`) renders a Day per day.
const Days = CalendarPrimitive.Days;

// The slot rows: the default slot (`{ slot }`) renders a SlotRow per slot.
const SlotRows = CalendarPrimitive.SlotRows;

// The days of the enclosing slot row: the default slot (`{ column }`)
// renders a Slot per column.
const Slots = CalendarPrimitive.Slots;

// The days that have events: the default slot (`{ day }`) renders a
// ListHeading, then a ListDay.
const ListDays = CalendarPrimitive.ListDays;

export { default as AllDayRow } from "./event-calendar-all-day-row.vue";
export { default as Column } from "./event-calendar-column.vue";
export { default as ColumnEvents } from "./event-calendar-column-events.vue";
export { default as ColumnHeader } from "./event-calendar-column-header.vue";
export { default as ColumnHeaders } from "./event-calendar-column-headers.vue";
export { default as Columns } from "./event-calendar-columns.vue";
export { default as Day } from "./event-calendar-day.vue";
export { default as DayEvents } from "./event-calendar-day-events.vue";
export { default as DayGrid } from "./event-calendar-day-grid.vue";
export { default as List } from "./event-calendar-list.vue";
export { default as ListDay } from "./event-calendar-list-day.vue";
export { default as ListEvent } from "./event-calendar-list-event.vue";
export { default as More } from "./event-calendar-more.vue";
export { default as Root } from "./event-calendar-root.vue";
export { default as Scroller } from "./event-calendar-scroller.vue";
export { default as Segment } from "./event-calendar-segment.vue";
export { default as Slot } from "./event-calendar-slot.vue";
export { default as SlotLabel } from "./event-calendar-slot-label.vue";
export { default as SlotRow } from "./event-calendar-slot-row.vue";
export { default as TimeEvent } from "./event-calendar-time-event.vue";
export { default as TimeGrid } from "./event-calendar-time-grid.vue";
export { default as Week } from "./event-calendar-week.vue";
export { default as WeekNumber } from "./event-calendar-week-number.vue";
export { Days, ListDays, SlotRows, Slots, Weeks, withClass };
