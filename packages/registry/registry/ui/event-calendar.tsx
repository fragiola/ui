"use client";

import {
    Next,
    Previous,
    Title,
    Today,
    Toolbar,
    ViewButton,
    ViewSwitch,
} from "./event-calendar/controls";
import { BusinessHours } from "./event-calendar/features/constraints";
import { DragPreview } from "./event-calendar/features/drag-and-drop";
import { Loading } from "./event-calendar/features/event-sources";
import { NowIndicator } from "./event-calendar/features/now-indicator";
import { ResizeHandle } from "./event-calendar/features/resize";
import { Selection } from "./event-calendar/features/selection";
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
} from "./event-calendar/layout";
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
} from "./event-calendar/parts";
import { Template } from "./event-calendar/templates";

// Event Calendar — an accessible event calendar (month, week, day, n-day
// and list views; selecting a range, moving and resizing events by pointer
// and keyboard, events dropped from outside, the current time, business
// hours, recurring events, time zones, events from a server) from
// @fragiola/calendar-react, styled by the `schedule` family. A special
// component: a styled layer over a published package, installed with one
// command. Named `event-calendar`, since `calendar` is the date picker's
// grid.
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
// features and the hooks are the package's:
//
//   import { createCalendarModel, useCalendar } from "@fragiola/calendar-react";
//   import { selection } from "@fragiola/calendar-react/selection";
//   import { dragAndDrop } from "@fragiola/calendar-react/drag-and-drop";
//   import { resize } from "@fragiola/calendar-react/resize";
//
// The external drop, recurrence and event sources entries add no part:
// an event from outside previews through DragPreview, a recurring event's
// occurrences are events, and a source's loading is the model's (Loading
// shows it).
//
// An event takes the palette the app gives it, per event: a palette class
// from its part's className function (`(state) =>
// paletteOf(state.calendarId)`), never a colour.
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
