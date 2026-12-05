"use client";

import {
    type CalendarEventJson,
    type CalendarInfoJson,
    type EventState,
    type MoreState,
    type Segment,
    useCalendar,
    useDayHeader,
} from "@fragiola/calendar-react";
import { dragAndDrop } from "@fragiola/calendar-react/drag-and-drop";
import { selection } from "@fragiola/calendar-react/selection";
import { ButtonGroup } from "#/components/ui/button-group";
import { EventCalendar } from "#/components/ui/event-calendar";

// A month composed from the parts: each calendar's events in its palette
// (the event part's className function returns a palette class, never a
// colour), week numbers before the days, and as many events as fit in a
// day (`dayMaxEvents: "auto"`, measured by the engine) — the rest behind
// "+N more", a Popover of the day's hidden events. Drag an event to another
// day; drag over days to select them.

const CALENDARS: CalendarInfoJson[] = [
    { id: "work", title: "Work" },
    { id: "personal", title: "Personal" },
    { id: "travel", title: "Travel" },
];

// Each calendar's palette: a class the app picks, per event.
const PALETTES: Record<string, string> = {
    work: "palette-blue",
    personal: "palette-green",
    travel: "palette-orange",
};

const palette = (state: EventState) => PALETTES[state.calendarId ?? ""];

// A day of this month (`YYYY-MM-DD`), so the events are always in view.
function day(n: number): string {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${String(n).padStart(2, "0")}`;
}

function event(
    id: string,
    title: string,
    calendarId: string,
    start: number,
    end = start + 1,
): CalendarEventJson {
    return {
        id,
        title,
        calendarId,
        allDay: true,
        start: day(start),
        end: day(end),
    };
}

const EVENTS: CalendarEventJson[] = [
    event("kickoff", "Q1 kickoff", "work", 2),
    event("dentist", "Dentist", "personal", 3),
    event("lisbon", "Lisbon trip", "travel", 8, 11),
    event("review", "Design review", "work", 9),
    event("launch", "Launch", "work", 15),
    event("standup", "Board meeting", "work", 15),
    event("yoga", "Yoga", "personal", 15),
    event("dinner", "Dinner with Ana", "personal", 15),
    event("payroll", "Payroll", "work", 22),
    event("party", "Year-end party", "personal", 18),
    event("berlin", "Berlin offsite", "travel", 23, 26),
];

const features = [selection(), dragAndDrop()] as const;

export default function EventCalendarMonth() {
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <EventCalendar.Root
                defaultEvents={EVENTS}
                defaultCalendars={CALENDARS}
                defaultView="month"
                features={features}
                settings={{ dayMaxEvents: "auto", weekNumbers: "iso" }}
                weekNumberColumn
                className="h-[560px]"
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
                                <EventCalendar.WeekNumber>
                                    {({ weekNumber }) => weekNumber}
                                </EventCalendar.WeekNumber>
                                <EventCalendar.Days>
                                    {(day) => (
                                        <EventCalendar.Day day={day}>
                                            <EventCalendar.DayHeader>
                                                <EventCalendar.DayNumber
                                                    day={day}
                                                />
                                                <EventCalendar.MorePopover
                                                    content={(state) => (
                                                        <Hidden state={state} />
                                                    )}
                                                />
                                            </EventCalendar.DayHeader>
                                            <EventCalendar.DayEvents>
                                                {(segment) => (
                                                    <Chip segment={segment} />
                                                )}
                                            </EventCalendar.DayEvents>
                                        </EventCalendar.Day>
                                    )}
                                </EventCalendar.Days>
                                <EventCalendar.Selection />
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

// An event in its calendar's palette.
function Chip({ segment }: { segment: Segment }) {
    const { model } = useCalendar();
    return (
        <EventCalendar.Segment segment={segment} className={palette}>
            <EventCalendar.EventTitle>
                {model.get("event-by", { id: segment.eventId })?.title}
            </EventCalendar.EventTitle>
        </EventCalendar.Segment>
    );
}

// What "+N more" opens: the day's hidden events, each in its palette.
function Hidden({ state }: { state: MoreState }) {
    const { model } = useCalendar();
    const parts = useDayHeader(state.date, {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
    return (
        <>
            <EventCalendar.ListHeading>
                {parts.map((part) => part.value).join("")}
            </EventCalendar.ListHeading>
            {state.hiddenOccurrenceIds.map((id) => {
                const eventId =
                    model.get("occurrence-by", { id })?.eventId ?? "";
                const event = model.get("event-by", { id: eventId });
                return (
                    <span
                        key={id}
                        className={`${PALETTES[event?.calendarId ?? ""] ?? ""} truncate rounded-md bg-palette-soft px-2 py-1 text-xs font-medium text-palette-accent`}
                    >
                        {event?.title}
                    </span>
                );
            })}
        </>
    );
}
