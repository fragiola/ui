"use client";

import {
    type AllDayRowProps,
    type AnyTypes,
    type CalendarFeatures,
    Calendar as CalendarPrimitive,
    type CalendarTypes,
    type ColumnEventsProps,
    type ColumnHeaderProps,
    type ColumnHeadersProps,
    type ColumnProps,
    type ColumnsProps,
    type DayEventsProps,
    type DayGridProps,
    type DayProps,
    type DaysProps,
    type ListDayProps,
    type ListDaysProps,
    type ListEventProps,
    type ListProps,
    type MoreProps,
    type RootProps,
    type ScrollerProps,
    type SegmentProps,
    type SlotLabelProps,
    type SlotProps,
    type SlotRowProps,
    type SlotRowsProps,
    type SlotsProps,
    type TimeEventProps,
    type TimeGridProps,
    type WeekNumberProps,
    type WeekProps,
    type WeeksProps,
} from "@fragiola/calendar-react";
import * as React from "react";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";

// The event calendar's parts, styled. The model, the commands, the engine
// (the roving focus, the pointer and keyboard gestures, the measuring) and
// the features (selection, drag and drop, resize, external drop, the now
// indicator, constraints, recurrence, event sources) come from
// @fragiola/calendar-react; appearance comes from the `schedule` family.
// Each part wraps the primitive of the same name and only adds its member's
// classes — `render`, `ref`, handlers, the generic types and the rest pass
// through untouched, and `className` stays a string or a function of the
// part's state (an event's palette, per event: `(state) =>
// paletteOf(state.calendarId)`).
//
// The package writes no text, and neither do these parts: a title, a date
// or a count is data the app renders (the layer's pieces in ./layout.tsx
// help). The navigation is in ./controls.tsx, the features' parts in
// ./features.
//
// The model API (createCalendarModel, createCalendarRef, the features, the
// hooks, the date helpers, the types) is not re-exported: it is imported
// from the package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

// A primitive's className is a string or a function of its state: the
// member's classes go in front of either, and cn lets the consumer's win
// (a palette class the app gives an event replaces none of the member's).
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return cn(base, className);
}

// The calendar: owns the model (unless given) and the engine, and fills the
// box it is given (a default height until the app gives one). Put the
// toolbar and the view's grid inside.
function Root<
    T extends CalendarTypes = AnyTypes,
    F extends CalendarFeatures = readonly [],
>(props: RootProps<T, F>) {
    // The props are spread whole, then the class replaced: the engine's
    // callbacks are a type mapped over the features, which a rest of the
    // props would lose.
    return (
        <CalendarPrimitive.Root<T, F>
            data-slot="event-calendar"
            {...props}
            className={withClass(schedule.root(), props.className)}
        />
    );
}

// ─── Month (and the all-day row's days) ─────────────────────────────────────

// A month's grid (`role="grid"`): name it with `aria-label`. Its
// ColumnHeaders, then its Weeks.
function DayGrid({ className, ...props }: DayGridProps) {
    return (
        <CalendarPrimitive.DayGrid
            data-slot="event-calendar-day-grid"
            className={withClass(schedule.dayGrid(), className)}
            {...props}
        />
    );
}

// The header row: `children` renders a ColumnHeader per weekday (a month)
// or per day (a time grid).
function ColumnHeaders({ className, ...props }: ColumnHeadersProps) {
    return (
        <CalendarPrimitive.ColumnHeaders
            data-slot="event-calendar-column-headers"
            className={withClass(schedule.columnHeaders(), className)}
            {...props}
        />
    );
}

// A weekday's or a day's header; its text is the app's (`useDayHeader`).
function ColumnHeader({ className, ...props }: ColumnHeaderProps) {
    return (
        <CalendarPrimitive.ColumnHeader
            data-slot="event-calendar-column-header"
            className={withClass(schedule.columnHeader(), className)}
            {...props}
        />
    );
}

// A month's rows: `children` renders a Week per row (no element).
function Weeks(props: WeeksProps) {
    return <CalendarPrimitive.Weeks {...props} />;
}

// A month's row: a Day per day (`children`), after a WeekNumber if the
// app renders one (give the Root `weekNumberColumn`).
function Week({ className, ...props }: WeekProps) {
    return (
        <CalendarPrimitive.Week
            data-slot="event-calendar-week"
            className={withClass(schedule.week(), className)}
            {...props}
        />
    );
}

// A row's week number, in the inset before its days.
function WeekNumber({ className, ...props }: WeekNumberProps) {
    return (
        <CalendarPrimitive.WeekNumber
            data-slot="event-calendar-week-number"
            className={withClass(schedule.weekNumber(), className)}
            {...props}
        />
    );
}

// The days of the enclosing row (no element): after a WeekNumber or the
// all-day row's label.
function Days(props: DaysProps) {
    return <CalendarPrimitive.Days {...props} />;
}

// A day of a month or of the all-day row: a cell of the roving focus. Put
// a DayHeader (its DayNumber, its More) and its DayEvents inside.
function Day({ className, ...props }: DayProps) {
    return (
        <CalendarPrimitive.Day
            data-slot="event-calendar-day"
            className={withClass(schedule.day(), className)}
            {...props}
        />
    );
}

// A day's events: `children` renders a Segment per event that starts in it.
function DayEvents({ className, ...props }: DayEventsProps) {
    return (
        <CalendarPrimitive.DayEvents
            data-slot="event-calendar-day-events"
            className={withClass(schedule.dayEvents(), className)}
            {...props}
        />
    );
}

// An event in a day grid: a soft chip in the palette the app gives it. Its
// content (an EventTitle) is the app's.
function Segment({ className, ...props }: SegmentProps) {
    return (
        <CalendarPrimitive.Segment
            data-slot="event-calendar-segment"
            className={withClass(schedule.segment(), className)}
            {...props}
        />
    );
}

// A day's "+N more", rendered while some of its events do not fit: what it
// opens is the app's (`onMoreClick` on the Root), or the layer's
// MorePopover.
function More({ className, ...props }: MoreProps) {
    return (
        <CalendarPrimitive.More
            data-slot="event-calendar-more"
            className={withClass(schedule.more(), className)}
            {...props}
        />
    );
}

// ─── Time grid (week, day, `days`) ──────────────────────────────────────────

// A time grid (`role="grid"`): name it with `aria-label`. Its
// ColumnHeaders, its AllDayRow, then a Scroller holding a Body with the
// SlotRows and the Columns.
function TimeGrid({ className, ...props }: TimeGridProps) {
    return (
        <CalendarPrimitive.TimeGrid
            data-slot="event-calendar-time-grid"
            className={withClass(schedule.timeGrid(), className)}
            {...props}
        />
    );
}

// The all-day row: an AllDayLabel, then Days of Days with their DayEvents.
function AllDayRow({ className, ...props }: AllDayRowProps) {
    return (
        <CalendarPrimitive.AllDayRow
            data-slot="event-calendar-all-day-row"
            className={withClass(schedule.allDayRow(), className)}
            {...props}
        />
    );
}

// What scrolls the slots (the engine autoscrolls it during a gesture).
function Scroller({ className, ...props }: ScrollerProps) {
    return (
        <CalendarPrimitive.Scroller
            data-slot="event-calendar-scroller"
            className={withClass(schedule.scroller(), className)}
            {...props}
        />
    );
}

// The slot rows: `children` renders a SlotRow per slot (no element).
function SlotRows(props: SlotRowsProps) {
    return <CalendarPrimitive.SlotRows {...props} />;
}

// A row of slots: its SlotLabel, then Slots.
function SlotRow({ className, ...props }: SlotRowProps) {
    return (
        <CalendarPrimitive.SlotRow
            data-slot="event-calendar-slot-row"
            className={withClass(schedule.slotRow(), className)}
            {...props}
        />
    );
}

// A slot row's label, in the axis: its time is the app's (`useSlotLabel`).
function SlotLabel({ className, ...props }: SlotLabelProps) {
    return (
        <CalendarPrimitive.SlotLabel
            data-slot="event-calendar-slot-label"
            className={withClass(schedule.slotLabel(), className)}
            {...props}
        />
    );
}

// The days of the enclosing slot row (no element): a Slot per column.
function Slots(props: SlotsProps) {
    return <CalendarPrimitive.Slots {...props} />;
}

// A day's cell at a time: a cell of the roving focus, where a press selects
// from. Memoised as the package's is: a slot row re-rendered for a day whose
// events changed skips the others.
const Slot = React.memo(function Slot({ className, ...props }: SlotProps) {
    return (
        <CalendarPrimitive.Slot
            data-slot="event-calendar-slot"
            className={withClass(schedule.slot(), className)}
            {...props}
        />
    );
});

// The columns' layer over the slot rows: `children` renders a Column per day.
function Columns({ className, ...props }: ColumnsProps) {
    return (
        <CalendarPrimitive.Columns
            data-slot="event-calendar-columns"
            className={withClass(schedule.columns(), className)}
            {...props}
        />
    );
}

// A day's column: its ColumnEvents, and the features' NowIndicator,
// BusinessHours, Selection and DragPreview.
function Column({ className, ...props }: ColumnProps) {
    return (
        <CalendarPrimitive.Column
            data-slot="event-calendar-column"
            className={withClass(schedule.column(), className)}
            {...props}
        />
    );
}

// A day's timed events: `children` renders a TimeEvent per event.
function ColumnEvents({ className, ...props }: ColumnEventsProps) {
    return (
        <CalendarPrimitive.ColumnEvents
            data-slot="event-calendar-column-events"
            className={withClass(schedule.columnEvents(), className)}
            {...props}
        />
    );
}

// A timed event in its column: a soft chip in the palette the app gives it.
// Its content (an EventTitle, an EventTime) is the app's.
function TimeEvent({ className, ...props }: TimeEventProps) {
    return (
        <CalendarPrimitive.TimeEvent
            data-slot="event-calendar-time-event"
            className={withClass(schedule.timeEvent(), className)}
            {...props}
        />
    );
}

// ─── List ───────────────────────────────────────────────────────────────────

// A list view: its ListDays (and an Empty when `state.empty`).
function List({ className, ...props }: ListProps) {
    return (
        <CalendarPrimitive.List
            data-slot="event-calendar-list"
            className={withClass(schedule.list(), className)}
            {...props}
        />
    );
}

// The days that have events (no element): a ListHeading, then a ListDay.
function ListDays(props: ListDaysProps) {
    return <CalendarPrimitive.ListDays {...props} />;
}

// A list day: `children` renders a ListEvent per event.
function ListDay({ className, ...props }: ListDayProps) {
    return (
        <CalendarPrimitive.ListDay
            data-slot="event-calendar-list-day"
            className={withClass(schedule.listDay(), className)}
            {...props}
        />
    );
}

// An event of a list day: the chip as a row, a tab stop of its own.
function ListEvent({ className, ...props }: ListEventProps) {
    return (
        <CalendarPrimitive.ListEvent
            data-slot="event-calendar-list-event"
            className={withClass(schedule.listEvent(), className)}
            {...props}
        />
    );
}

export {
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
    withClass,
};
