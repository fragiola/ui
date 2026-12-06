import type {
    CalendarEventJson,
    CalendarSettingsJson,
} from "@fragiola/calendar-react";
import { EventCalendar } from "#/components/ui/event-calendar";

// The same calendar under each condition, beside the default, as a week
// and as a month: two palette swaps on the root (the template's className:
// the rules, the selection, the focus, today and the events without a
// palette of their own take it — the events here have none), each density
// (the slots, the lanes, the day gap and the axis follow the spacing
// scale), right-to-left (the axis, the headers, the chevrons, the events'
// continuing edges and the now indicator's dot mirror) and the other
// design axes on a frame. Dark comes from the toolbar.

const pad = (n: number) => String(n).padStart(2, "0");

// A day of this week, Monday first, as a date or a local date-time.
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

const EVENTS: CalendarEventJson[] = [
    {
        id: "a",
        title: "Planning",
        allDay: false,
        start: on(0, "09:00"),
        end: on(0, "10:30"),
    },
    {
        id: "b",
        title: "Review",
        allDay: false,
        start: on(1, "09:30"),
        end: on(1, "11:00"),
    },
    {
        id: "c",
        title: "Pairing",
        allDay: false,
        start: on(1, "10:00"),
        end: on(1, "12:00"),
    },
    { id: "d", title: "Workshop", allDay: true, start: on(2), end: on(5) },
    {
        id: "e",
        title: "Demo",
        allDay: false,
        start: on(4, "13:00"),
        end: on(4, "14:00"),
    },
    {
        id: "f",
        title: "Retro",
        allDay: false,
        start: on(4, "15:00"),
        end: on(4, "16:00"),
    },
];

const frames: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-raised", className: "palette-raised" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "elevation flat", attrs: { "data-elevation": "flat" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
];

// The week starts on Monday, the day the events are counted from. Without
// it the first day comes from the locale, and where that is Sunday the week
// shown on a Sunday is the one after the events.
const SETTINGS: CalendarSettingsJson = { firstDayOfWeek: 1 };

export default function EventCalendarMatrix() {
    return (
        <div className="grid w-[80rem] max-w-full grid-cols-1 gap-6 lg:grid-cols-2">
            {frames.map(({ label, className, attrs }) => (
                <figure
                    key={label}
                    className="flex min-w-0 flex-col gap-2"
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <EventCalendar.Template.Simple
                        defaultEvents={EVENTS}
                        defaultView="week"
                        settings={SETTINGS}
                        className={`h-[26rem] ${className ?? ""}`}
                    />
                    <EventCalendar.Template.Simple
                        defaultEvents={EVENTS}
                        defaultView="month"
                        settings={SETTINGS}
                        className={`h-[26rem] ${className ?? ""}`}
                    />
                </figure>
            ))}
        </div>
    );
}
