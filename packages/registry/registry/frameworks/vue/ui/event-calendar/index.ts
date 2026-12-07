import {
    Next,
    Previous,
    Title,
    Today,
    Toolbar,
    ViewButton,
    ViewSwitch,
} from "./controls";
import { BusinessHours } from "./features/constraints";
import { DragPreview } from "./features/drag-and-drop";
import { Loading } from "./features/event-sources";
import { NowIndicator } from "./features/now-indicator";
import { ResizeHandle } from "./features/resize";
import { Selection } from "./features/selection";
import {
    AllDayLabel,
    Body,
    DayHeader,
    DayNumber,
    Empty,
    EventTime,
    EventTitle,
    ListHeading,
    MorePopover,
} from "./layout";
import {
    AllDayRow,
    Column,
    ColumnEvents,
    ColumnHeader,
    ColumnHeaders,
    Columns,
    Day,
    DayEvents,
    DayGrid,
    Days,
    List,
    ListDay,
    ListDays,
    ListEvent,
    More,
    Root,
    Scroller,
    Segment,
    Slot,
    SlotLabel,
    SlotRow,
    SlotRows,
    Slots,
    TimeEvent,
    TimeGrid,
    Week,
    WeekNumber,
    Weeks,
} from "./parts";
import { Template } from "./templates";

// Event Calendar — an accessible event calendar (month, week, day, n-day
// and list views; selecting a range, moving and resizing events by pointer
// and keyboard, events dropped from outside, the current time, business
// hours, recurring events, time zones, events from a server) from
// @fragiola/calendar-vue, styled by the `schedule` family, in Vue (React's:
// ui/event-calendar.tsx). A special component: a styled layer over a
// published package, installed with one command. Named `event-calendar`,
// since `calendar` is the date picker's grid.
//
// One export, `EventCalendar`: the package's parts under the same names
// (Root, Previous, Next, Today, ViewButton, DayGrid, ColumnHeaders,
// ColumnHeader, Weeks, Week, WeekNumber, Days, Day, DayEvents, Segment,
// More, TimeGrid, AllDayRow, Scroller, SlotRows, SlotRow, SlotLabel, Slots,
// Slot, Columns, Column, ColumnEvents, TimeEvent, List, ListDays, ListDay,
// ListEvent) and its feature entries' (Selection from `/selection`,
// DragPreview from `/drag-and-drop`, ResizeHandle from `/resize`,
// NowIndicator from `/now-indicator`, BusinessHours from `/constraints`),
// each wearing its `schedule` member, plus the pieces the package leaves to
// the app: the Toolbar, the view's Title and the ViewSwitch (the registry's
// Segmented Control), a day's DayHeader and DayNumber, an event's
// EventTitle and EventTime, the AllDayLabel, the Body of the slot rows and
// the columns, a list day's ListHeading, an Empty list, a MorePopover (the
// registry's Popover) and the Loading of event sources (the registry's
// Spinner). The navigation is the registry's Clickable. The model, the
// features and the composables are the package's:
//
//   import { createCalendarModel, useCalendar } from "@fragiola/calendar-vue";
//   import { selection } from "@fragiola/calendar-vue/selection";
//   import { dragAndDrop } from "@fragiola/calendar-vue/drag-and-drop";
//   import { resize } from "@fragiola/calendar-vue/resize";
//
// The external drop, recurrence and event sources entries add no part:
// an event from outside previews through DragPreview, a recurring event's
// occurrences are events, and a source's loading is the model's (Loading
// shows it).
//
// An event takes the palette the app gives it, per event: a palette class
// on the element of its part's `#render` slot (`:class="paletteOf(
// state.calendarId)"`, React's className function), never a colour.
//
// EventCalendar.Template.Simple renders a whole calendar from its events;
// the parts are there for the calendar that outgrows it.
//
// See the parts for what each one adds, and families/schedule.ts for why
// it looks the way it does.

export const EventCalendar = {
    Template,
    Root,
    Previous,
    Next,
    Today,
    ViewButton,
    DayGrid,
    ColumnHeaders,
    ColumnHeader,
    Weeks,
    Week,
    WeekNumber,
    Days,
    Day,
    DayEvents,
    Segment,
    More,
    TimeGrid,
    AllDayRow,
    Scroller,
    SlotRows,
    SlotRow,
    SlotLabel,
    Slots,
    Slot,
    Columns,
    Column,
    ColumnEvents,
    TimeEvent,
    List,
    ListDays,
    ListDay,
    ListEvent,
    Selection,
    DragPreview,
    ResizeHandle,
    NowIndicator,
    BusinessHours,
    Toolbar,
    Title,
    ViewSwitch,
    DayHeader,
    DayNumber,
    EventTitle,
    EventTime,
    AllDayLabel,
    Body,
    ListHeading,
    Empty,
    MorePopover,
    Loading,
};
