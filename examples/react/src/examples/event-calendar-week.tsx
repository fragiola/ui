"use client";

import {
    type AnyTypes,
    type CalendarEngineEventOf,
    type CalendarEventJson,
    type CalendarInfoJson,
    type CalendarSettingsJson,
    type EventState,
    type TimeSegment,
    useCalendar,
    useCalendarRef,
    useDayHeader,
    useSlotLabel,
} from "@fragiola/calendar-react";
import { constraints } from "@fragiola/calendar-react/constraints";
import { dragAndDrop } from "@fragiola/calendar-react/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-react/now-indicator";
import { resize } from "@fragiola/calendar-react/resize";
import { selection } from "@fragiola/calendar-react/selection";
import { ButtonGroup } from "#/components/ui/button-group";
import { EventCalendar } from "#/components/ui/event-calendar";

// A week composed from the parts, with every gesture: drag over slots to
// select a span of time and it becomes an event; drag an event to move it
// and pull its top or bottom edge to resize it, the dashed preview showing
// the new times; Tab reaches the grid, the arrows walk the slots, Enter on
// an event grabs it for the arrows. Business hours (9 to 6, weekdays) are
// the light slots, and events are kept inside them (`constraints()`); the
// red line is now. The switch shows the week, a day or three days.

// A local date-time on a day of this week, Monday first (`HH:mm`).
function at(offset: number, time: string): string {
    const today = new Date();
    const [hours, minutes] = time.split(":").map(Number);
    return new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - ((today.getDay() + 6) % 7) + offset,
        hours,
        minutes,
    ).toISOString();
}

const EVENTS: CalendarEventJson[] = [
    {
        id: "standup",
        title: "Stand-up",
        calendarId: "team",
        allDay: false,
        start: at(0, "09:00"),
        end: at(0, "09:30"),
    },
    {
        id: "roadmap",
        title: "Roadmap",
        calendarId: "team",
        allDay: false,
        start: at(1, "10:00"),
        end: at(1, "12:00"),
    },
    {
        id: "focus",
        title: "Focus time",
        calendarId: "me",
        allDay: false,
        start: at(1, "13:00"),
        end: at(1, "15:30"),
    },
    {
        id: "one-on-one",
        title: "1:1 with Sam",
        calendarId: "me",
        allDay: false,
        start: at(2, "11:00"),
        end: at(2, "11:45"),
    },
    {
        id: "demo",
        title: "Demo",
        calendarId: "team",
        allDay: false,
        start: at(3, "15:00"),
        end: at(3, "16:00"),
    },
    {
        id: "hiring",
        title: "Hiring sync",
        calendarId: "team",
        allDay: false,
        start: at(3, "15:30"),
        end: at(3, "16:30"),
    },
];

const CALENDARS: CalendarInfoJson[] = [
    { id: "team", title: "Team" },
    { id: "me", title: "Me" },
];

const PALETTES: Record<string, string> = {
    team: "palette-purple",
    me: "palette-blue",
};

const palette = (state: EventState) => PALETTES[state.calendarId ?? ""];

const features = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
    constraints(),
] as const;

const SETTINGS: CalendarSettingsJson = {
    firstDayOfWeek: 1,
    businessHours: [
        { daysOfWeek: [1, 2, 3, 4, 5], startTime: "09:00", endTime: "18:00" },
    ],
    eventConstraint: "business-hours",
};

export default function EventCalendarWeek() {
    const calendar = useCalendarRef<AnyTypes, typeof features>();
    // A selected range becomes an event, then the selection clears.
    const create = (event: CalendarEngineEventOf<"select">) => {
        const model = calendar.current?.model;
        if (!model) return;
        model.run("event.add", {
            title: "New event",
            calendarId: "me",
            ...event.range,
        });
        model.run("selection.clear", {});
    };
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <EventCalendar.Root
                defaultEvents={EVENTS}
                defaultCalendars={CALENDARS}
                defaultView="week"
                features={features}
                settings={SETTINGS}
                calendarRef={calendar}
                onSelect={create}
                className="h-[560px]"
            >
                <EventCalendar.Toolbar>
                    <EventCalendar.Title />
                    <EventCalendar.Today />
                    <ButtonGroup.Root>
                        <EventCalendar.Previous />
                        <EventCalendar.Next />
                    </ButtonGroup.Root>
                    <EventCalendar.ViewSwitch
                        views={[
                            { view: "week", label: "Week" },
                            { view: "days", days: 3, label: "3 days" },
                            { view: "day", label: "Day" },
                        ]}
                    />
                </EventCalendar.Toolbar>
                <EventCalendar.TimeGrid aria-label="Week">
                    <EventCalendar.ColumnHeaders>
                        {(date) => <Header date={date} />}
                    </EventCalendar.ColumnHeaders>
                    <EventCalendar.AllDayRow>
                        <EventCalendar.AllDayLabel />
                        <EventCalendar.Days>
                            {(day) => (
                                <EventCalendar.Day day={day}>
                                    <EventCalendar.DayEvents>
                                        {(segment) => (
                                            <EventCalendar.Segment
                                                segment={segment}
                                                className={palette}
                                            />
                                        )}
                                    </EventCalendar.DayEvents>
                                </EventCalendar.Day>
                            )}
                        </EventCalendar.Days>
                        <EventCalendar.Selection />
                    </EventCalendar.AllDayRow>
                    <EventCalendar.Scroller ref={scrollToMorning}>
                        <EventCalendar.Body>
                            <EventCalendar.SlotRows>
                                {(slot) => (
                                    <EventCalendar.SlotRow slot={slot}>
                                        <EventCalendar.SlotLabel>
                                            {slot.time.endsWith(":00") ? (
                                                <Hour time={slot.time} />
                                            ) : null}
                                        </EventCalendar.SlotLabel>
                                        <EventCalendar.Slots>
                                            {(column) => (
                                                <EventCalendar.Slot
                                                    date={column.date}
                                                />
                                            )}
                                        </EventCalendar.Slots>
                                    </EventCalendar.SlotRow>
                                )}
                            </EventCalendar.SlotRows>
                            <EventCalendar.Columns>
                                {(column) => (
                                    <EventCalendar.Column column={column}>
                                        <EventCalendar.BusinessHours />
                                        <EventCalendar.ColumnEvents>
                                            {(segment) => (
                                                <Event segment={segment} />
                                            )}
                                        </EventCalendar.ColumnEvents>
                                        <EventCalendar.NowIndicator />
                                        <EventCalendar.Selection />
                                        <EventCalendar.DragPreview>
                                            {({ preview }) => (
                                                <EventCalendar.EventTime>
                                                    {times(
                                                        preview.start,
                                                        preview.end,
                                                    )}
                                                </EventCalendar.EventTime>
                                            )}
                                        </EventCalendar.DragPreview>
                                    </EventCalendar.Column>
                                )}
                            </EventCalendar.Columns>
                        </EventCalendar.Body>
                    </EventCalendar.Scroller>
                </EventCalendar.TimeGrid>
            </EventCalendar.Root>
        </div>
    );
}

/** Opens the grid at 08:00 (the scroll position is the app's). */
function scrollToMorning(element: HTMLElement | null) {
    const eight = element?.querySelector<HTMLElement>('[data-time="08:00"]');
    if (element && eight) element.scrollTop = eight.offsetTop - 8;
}

const TIME = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
});

const times = (start: string, end: string) =>
    TIME.formatRange(Date.parse(start), Date.parse(end));

function Header({ date }: { date: string }) {
    const parts = useDayHeader(date);
    return (
        <EventCalendar.ColumnHeader date={date}>
            {parts.map((part) => part.value).join("")}
        </EventCalendar.ColumnHeader>
    );
}

function Hour({ time }: { time: string }) {
    const parts = useSlotLabel(time, { hour: "numeric" });
    return parts.map((part) => part.value).join("");
}

// A timed event in its calendar's palette: its title, its times, a resize
// handle at each end.
function Event({ segment }: { segment: TimeSegment }) {
    const { model } = useCalendar();
    const event = model.get("event-by", { id: segment.eventId });
    return (
        <EventCalendar.TimeEvent segment={segment} className={palette}>
            <EventCalendar.EventTitle>{event?.title}</EventCalendar.EventTitle>
            {event ? (
                <EventCalendar.EventTime>
                    {times(event.start, event.end)}
                </EventCalendar.EventTime>
            ) : null}
            <EventCalendar.ResizeHandle edge="start" />
            <EventCalendar.ResizeHandle edge="end" />
        </EventCalendar.TimeEvent>
    );
}
