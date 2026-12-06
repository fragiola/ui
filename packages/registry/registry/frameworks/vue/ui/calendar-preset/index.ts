import Item from "./calendar-preset-item.vue";
import List from "./calendar-preset-list.vue";

// CalendarPreset — a button that sets a calendar's value to a known date or
// range ("Today", "Last 7 days"), in Vue (React's: ui/calendar-preset.tsx).
// It goes anywhere inside a Calendar or RangeCalendar Root, inline or in a
// picker's popup, where a press is a choice (the popup closes).
//
//   List  a column of presets beside the calendar (`calendar.presets`)
//   Item  one preset (`calendar.preset`)

export const CalendarPreset = {
    List,
    Item,
};
