import {
    type AnyTypes,
    type CalendarEventJson,
    type CalendarInfoJson,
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
import { useEffect } from "react";
import { EventCalendar } from "#/components/ui/event-calendar";

// The parts' states in one place: events in four palettes, two of them
// overlapping, a multi-day event continuing past the week's ends in both
// directions, the business hours (the slots outside them dimmed, their
// edges dashed), the now indicator, a selected range (set on mount), days
// outside `validRange` (disabled) and each view button, the third pressed.
// Hold an event to see it lift and its dashed landing place; pull an edge.

const pad = (n: number) => String(n).padStart(2, "0");

function on(offset: number, time?: string): string {
    const today = new Date();
    const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - ((today.getDay() + 6) % 7) + offset,
    );
    if (!time) {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }
    const [hours, minutes] = time.split(":").map(Number);
    date.setHours(hours ?? 0, minutes ?? 0);
    return date.toISOString();
}

const CALENDARS: CalendarInfoJson[] = [
    { id: "blue", title: "Blue" },
    { id: "green", title: "Green" },
    { id: "orange", title: "Orange" },
    { id: "rose", title: "Rose" },
];

const EVENTS: CalendarEventJson[] = [
    {
        id: "a",
        title: "Blue",
        calendarId: "blue",
        allDay: false,
        start: on(0, "09:00"),
        end: on(0, "11:00"),
    },
    {
        id: "b",
        title: "Green overlaps",
        calendarId: "green",
        allDay: false,
        start: on(0, "10:00"),
        end: on(0, "12:00"),
    },
    {
        id: "c",
        title: "Orange",
        calendarId: "orange",
        allDay: false,
        start: on(2, "14:00"),
        end: on(2, "15:00"),
    },
    {
        id: "d",
        title: "Rose",
        calendarId: "rose",
        allDay: false,
        start: on(3, "09:00"),
        end: on(3, "09:30"),
    },
    {
        id: "e",
        title: "Across the weeks",
        allDay: true,
        start: on(-2),
        end: on(9),
    },
    {
        id: "f",
        title: "No palette",
        allDay: false,
        start: on(1, "11:00"),
        end: on(1, "12:00"),
    },
];

const palette = (state: EventState) =>
    state.calendarId ? `palette-${state.calendarId}` : undefined;

const features = [
    selection(),
    dragAndDrop(),
    resize(),
    nowIndicator(),
    constraints(),
] as const;

export default function EventCalendarParts() {
    const calendar = useCalendarRef<AnyTypes, typeof features>();
    useEffect(() => {
        calendar.current?.model.run("selection.set", {
            start: on(4, "10:00"),
            end: on(4, "11:30"),
            allDay: false,
        });
    }, [calendar]);
    return (
        <EventCalendar.Root
            defaultEvents={EVENTS}
            defaultCalendars={CALENDARS}
            defaultView="week"
            features={features}
            calendarRef={calendar}
            settings={{
                firstDayOfWeek: 1,
                validRange: { end: on(6) },
                businessHours: [
                    {
                        daysOfWeek: [1, 2, 3, 4, 5],
                        startTime: "09:00",
                        endTime: "17:00",
                    },
                ],
            }}
            className="h-[40rem] w-[60rem] max-w-full"
        >
            <EventCalendar.Toolbar>
                <EventCalendar.Title />
                <EventCalendar.Previous />
                <EventCalendar.Today />
                <EventCalendar.Next />
                <EventCalendar.ViewButton view="day">
                    Day
                </EventCalendar.ViewButton>
                <EventCalendar.ViewButton view="week">
                    Week
                </EventCalendar.ViewButton>
                <EventCalendar.ViewButton view="month">
                    Month
                </EventCalendar.ViewButton>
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
                                        >
                                            <EventCalendar.EventTitle>
                                                <Title id={segment.eventId} />
                                            </EventCalendar.EventTitle>
                                            <EventCalendar.ResizeHandle edge="start" />
                                            <EventCalendar.ResizeHandle edge="end" />
                                        </EventCalendar.Segment>
                                    )}
                                </EventCalendar.DayEvents>
                            </EventCalendar.Day>
                        )}
                    </EventCalendar.Days>
                    <EventCalendar.Selection />
                    <EventCalendar.DragPreview />
                </EventCalendar.AllDayRow>
                <EventCalendar.Scroller
                    ref={(element) => {
                        const eight = element?.querySelector<HTMLElement>(
                            '[data-time="08:00"]',
                        );
                        if (element && eight)
                            element.scrollTop = eight.offsetTop - 8;
                    }}
                >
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
                                    <EventCalendar.DragPreview />
                                </EventCalendar.Column>
                            )}
                        </EventCalendar.Columns>
                    </EventCalendar.Body>
                </EventCalendar.Scroller>
            </EventCalendar.TimeGrid>
        </EventCalendar.Root>
    );
}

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

function Title({ id }: { id: string }) {
    const { model } = useCalendar();
    return model.get("event-by", { id })?.title ?? null;
}

function Event({ segment }: { segment: TimeSegment }) {
    return (
        <EventCalendar.TimeEvent segment={segment} className={palette}>
            <EventCalendar.EventTitle>
                <Title id={segment.eventId} />
            </EventCalendar.EventTitle>
            <EventCalendar.ResizeHandle edge="start" />
            <EventCalendar.ResizeHandle edge="end" />
        </EventCalendar.TimeEvent>
    );
}
