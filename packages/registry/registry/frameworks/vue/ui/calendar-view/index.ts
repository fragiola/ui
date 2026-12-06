import { CalendarView as CalendarViewPrimitive } from "@fragiola/primitives-vue/calendar-view";
import TemplateSimple from "./calendar-view-template-simple.vue";
import Trigger from "./calendar-view-trigger.vue";

// CalendarView — a day calendar's grid switched between days, months and
// years, in Vue (React's: ui/calendar-view.tsx): the Trigger goes one view
// up, a choice in a view goes back down to it (navigation only: the value is
// chosen in the day grid), and the new view's focused cell takes the focus.
// It goes inside a Calendar, RangeCalendar or MultipleCalendar Root, inline
// or in a picker's popup.
//
//   Root      the view state, no element; its default slot gets the view
//   Trigger   the heading as a button, with a chevron
//   Template.Simple  the three views, each headed by the Trigger

export const CalendarView = {
    Root: CalendarViewPrimitive.Root,
    Trigger,
    Template: { Simple: TemplateSimple },
};
