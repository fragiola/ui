"use client";

import {
    type AnyTypes,
    type CalendarEventJson,
    type Segment,
    useCalendar,
    useDayHeader,
} from "@fragiola/calendar-react";
import { dragAndDrop } from "@fragiola/calendar-react/drag-and-drop";
import {
    type RecurrenceFeature,
    recurrence,
} from "@fragiola/calendar-react/recurrence";
import { RepeatIcon } from "lucide-react";
import { ButtonGroup } from "#/components/ui/button-group";
import { EventCalendar } from "#/components/ui/event-calendar";

// Recurring events (`recurrence()`): a rule (an RFC 5545 RRULE) repeats an
// event, and each occurrence is an event of its own on the grid — here a
// weekly team lunch, a pay day on the 15th of every month and a sprint
// review every other Friday, each with a repeat mark. Drag one occurrence
// to another day: only that one moves (`recurringScope: "this"`, the
// default), the others keep the rule.

const pad = (n: number) => String(n).padStart(2, "0");

// The first day of this month, moved by `days` (`YYYY-MM-DD`).
function day(days: number): string {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), 1 + days);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The first given weekday (0 Sunday) of this month, moved by `weeks`.
function first(weekday: number, weeks = 0): string {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
    return day(((weekday - start + 7) % 7) + weeks * 7);
}

const next = (date: string) => {
    const [y, m, d] = date.split("-").map(Number);
    const after = new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + 1);
    return `${after.getFullYear()}-${pad(after.getMonth() + 1)}-${pad(after.getDate())}`;
};

const EVENTS: CalendarEventJson[] = [
    {
        id: "lunch",
        title: "Team lunch",
        allDay: true,
        start: first(3),
        end: next(first(3)),
        recurrence: { rule: "FREQ=WEEKLY;BYDAY=WE" },
    },
    {
        id: "payday",
        title: "Pay day",
        allDay: true,
        start: day(14),
        end: day(15),
        recurrence: { rule: "FREQ=MONTHLY;BYMONTHDAY=15" },
    },
    {
        id: "review",
        title: "Sprint review",
        allDay: true,
        start: first(5),
        end: next(first(5)),
        recurrence: { rule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=FR" },
    },
    {
        id: "launch",
        title: "Launch",
        allDay: true,
        start: first(2, 2),
        end: next(first(2, 2)),
    },
];

const features = [recurrence(), dragAndDrop()] as const;

export default function EventCalendarRecurring() {
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <EventCalendar.Root
                defaultEvents={EVENTS}
                defaultView="month"
                features={features}
                className="palette-surface-purple h-[520px]"
            >
                <EventCalendar.Toolbar>
                    <EventCalendar.Title />
                    <EventCalendar.Today />
                    <ButtonGroup.Root>
                        <EventCalendar.Previous aria-label="Previous month" />
                        <EventCalendar.Next aria-label="Next month" />
                    </ButtonGroup.Root>
                </EventCalendar.Toolbar>
                <EventCalendar.DayGrid aria-label="Month">
                    <EventCalendar.ColumnHeaders>
                        {(date) => <Weekday date={date} />}
                    </EventCalendar.ColumnHeaders>
                    <EventCalendar.Weeks>
                        {(week) => (
                            <EventCalendar.Week week={week}>
                                <EventCalendar.Days>
                                    {(day) => (
                                        <EventCalendar.Day day={day}>
                                            <EventCalendar.DayHeader>
                                                <EventCalendar.DayNumber
                                                    day={day}
                                                />
                                            </EventCalendar.DayHeader>
                                            <EventCalendar.DayEvents>
                                                {(segment) => (
                                                    <Occurrence
                                                        segment={segment}
                                                    />
                                                )}
                                            </EventCalendar.DayEvents>
                                        </EventCalendar.Day>
                                    )}
                                </EventCalendar.Days>
                                <EventCalendar.DragPreview />
                            </EventCalendar.Week>
                        )}
                    </EventCalendar.Weeks>
                </EventCalendar.DayGrid>
            </EventCalendar.Root>
        </div>
    );
}

function Weekday({ date }: { date: string }) {
    const parts = useDayHeader(date, { weekday: "short" });
    return (
        <EventCalendar.ColumnHeader date={date}>
            {parts.map((part) => part.value).join("")}
        </EventCalendar.ColumnHeader>
    );
}

// An occurrence: its title (its own, if renamed alone) and a repeat mark
// when its event repeats (`is("event-recurring")`).
function Occurrence({ segment }: { segment: Segment }) {
    const { model } = useCalendar<AnyTypes, readonly [RecurrenceFeature]>();
    const title =
        model.get("occurrence-by", { id: segment.occurrenceId })?.title ??
        model.get("event-by", { id: segment.eventId })?.title;
    const repeats = model.is("event-recurring", { eventId: segment.eventId });
    return (
        <EventCalendar.Segment segment={segment}>
            {repeats ? (
                <RepeatIcon aria-label="Repeats" className="size-3 shrink-0" />
            ) : null}
            <EventCalendar.EventTitle>{title}</EventCalendar.EventTitle>
        </EventCalendar.Segment>
    );
}
