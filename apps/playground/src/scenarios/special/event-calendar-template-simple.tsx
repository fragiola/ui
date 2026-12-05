import type { CalendarEventJson } from "@fragiola/calendar-react";
import { EventCalendar } from "#/components/ui/event-calendar";

// EventCalendar.Template.Simple in four shapes: a month with more events in
// a day than it shows ("+N more" opens the rest); a day; a list; and empty
// (the grid with nothing in it, the list's "No events").

const pad = (n: number) => String(n).padStart(2, "0");

function on(offset: number, time?: string): string {
    const today = new Date();
    const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + offset,
    );
    if (!time) {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }
    const [hours, minutes] = time.split(":").map(Number);
    date.setHours(hours ?? 0, minutes ?? 0);
    return date.toISOString();
}

const EVENTS: CalendarEventJson[] = [
    {
        id: "a",
        title: "Breakfast",
        allDay: false,
        start: on(0, "08:00"),
        end: on(0, "09:00"),
    },
    {
        id: "b",
        title: "Stand-up",
        allDay: false,
        start: on(0, "09:30"),
        end: on(0, "09:45"),
    },
    {
        id: "c",
        title: "Customer call",
        allDay: false,
        start: on(0, "11:00"),
        end: on(0, "12:00"),
    },
    {
        id: "d",
        title: "Deep work",
        allDay: false,
        start: on(0, "13:00"),
        end: on(0, "16:00"),
    },
    { id: "e", title: "Conference", allDay: true, start: on(2), end: on(4) },
    { id: "f", title: "Release", allDay: true, start: on(-3), end: on(-2) },
];

export default function EventCalendarTemplateSimple() {
    return (
        <div className="flex w-[60rem] max-w-full flex-col gap-8">
            <EventCalendar.Template.Simple
                defaultEvents={EVENTS}
                defaultView="month"
            />
            <EventCalendar.Template.Simple
                defaultEvents={EVENTS}
                defaultView="day"
                className="h-[30rem]"
            />
            <EventCalendar.Template.Simple
                defaultEvents={EVENTS}
                defaultView="list"
                className="h-[24rem]"
            />
            <EventCalendar.Template.Simple
                defaultView="list"
                className="h-[16rem]"
            />
        </div>
    );
}
