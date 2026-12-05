"use client";

import {
    Calendar as CalendarPrimitive,
    type DayCell,
    type MoreProps,
    type MoreState,
} from "@fragiola/calendar-react";
import type * as React from "react";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";
import { Popover } from "#/ui/popover";
import { withClass } from "./parts";

// Pieces the package leaves to the app, as parts: what a day, an event, the
// time axis and a list day show around the package's elements (a day's
// header and number, an event's title and time, the all-day label, the box
// of the slot rows and the columns, a list day's heading, an empty list) and
// a "+N more" that opens a Popover of the registry's. They render what they
// are given: titles and dates are the app's data.

// The top of a month's day: its DayNumber, then its More.
function DayHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="event-calendar-day-header"
            className={cn(schedule.dayHeader(), className)}
            {...props}
        />
    );
}

// A day's number (`day.date`'s day of the month unless given children):
// today's is `current` — the foundation's `data-active`, as the date
// picker's item — and a day outside the month secondary.
function DayNumber({
    day,
    className,
    children,
    ...props
}: React.ComponentProps<"span"> & {
    /** the day, from Week's children function */
    day: DayCell;
}) {
    return (
        <span
            data-slot="event-calendar-day-number"
            data-active={day.today ? "" : undefined}
            className={cn(schedule.dayNumber(), className)}
            {...props}
        >
            {children ?? Number(day.date.slice(8))}
        </span>
    );
}

// The all-day row's label, in the axis: "All day" unless given children.
// Hidden from assistive technology: the row's days are its cells.
function AllDayLabel({
    className,
    children,
    ...props
}: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="event-calendar-all-day-label"
            aria-hidden
            className={cn(schedule.allDayLabel(), className)}
            {...props}
        >
            {children ?? "All day"}
        </div>
    );
}

// The box the SlotRows and the Columns' layer share, inside the Scroller:
// the layer is laid over the rows in it.
function Body({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="event-calendar-body"
            className={cn(schedule.body(), className)}
            {...props}
        />
    );
}

// An event's title, truncated.
function EventTitle({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="event-calendar-event-title"
            className={cn(schedule.eventTitle(), className)}
            {...props}
        />
    );
}

// An event's time, secondary.
function EventTime({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="event-calendar-event-time"
            className={cn(schedule.eventTime(), className)}
            {...props}
        />
    );
}

// A list day's heading, before its ListDay: sticking to the top while its
// events scroll.
function ListHeading({ className, ...props }: React.ComponentProps<"h3">) {
    return (
        <h3
            data-slot="event-calendar-list-heading"
            className={cn(schedule.listHeading(), className)}
            {...props}
        />
    );
}

// What an empty list shows (List's `state.empty`): "No events" unless given
// children.
function Empty({ className, children, ...props }: React.ComponentProps<"p">) {
    return (
        <p
            data-slot="event-calendar-empty"
            className={cn(schedule.empty(), className)}
            {...props}
        >
            {children ?? "No events"}
        </p>
    );
}

// A day's "+N more" that opens a Popover of the registry's: the More (its
// label `+N more` unless given children) is the Popover's trigger, and
// `content` renders what it opens from its state — the hidden events' ids
// and the day (`hiddenOccurrenceIds`, `date`). The Root's `onMoreClick`
// still hears the press.
function MorePopover({
    content,
    className,
    children,
    ...props
}: Omit<MoreProps, "render" | "content"> & {
    /** what the popover shows: the day's hidden events, from its state */
    content: (state: MoreState) => React.ReactNode;
}) {
    return (
        <CalendarPrimitive.More
            className={withClass(schedule.more(), className)}
            render={(moreProps, state) => (
                <Popover.Root>
                    <Popover.Trigger {...moreProps} />
                    <Popover.Content
                        showClose={false}
                        align="start"
                        className={schedule.morePopover()}
                    >
                        {content(state)}
                    </Popover.Content>
                </Popover.Root>
            )}
            {...props}
        >
            {children ?? ((state) => `+${state.hiddenCount} more`)}
        </CalendarPrimitive.More>
    );
}

export {
    AllDayLabel,
    Body,
    DayHeader,
    DayNumber,
    Empty,
    EventTime,
    EventTitle,
    ListHeading,
    MorePopover,
};
