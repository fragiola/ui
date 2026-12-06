import type {
    CalendarEventJson,
    CalendarSettingsJson,
} from "@fragiola/calendar-react";
import { EventCalendar } from "#/components/ui/event-calendar";

// Event Calendar's panel: this week, its toolbar above the time grid. The
// toolbar and the grid sit on the panel's inset, the grid in its own frame,
// which sets it apart from the toolbar.

// This week's Monday plus `offset` days, as a document date.
function monday(offset = 0): string {
    const today = new Date();
    const day = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - ((today.getDay() + 6) % 7) + offset,
    );
    const month = String(day.getMonth() + 1).padStart(2, "0");
    return `${day.getFullYear()}-${month}-${String(day.getDate()).padStart(2, "0")}`;
}

// A local date-time on a day of this week (`HH:mm`).
function at(offset: number, time: string): string {
    const [hours, minutes] = time.split(":").map(Number);
    const [year, month, day] = monday(offset).split("-").map(Number);
    return new Date(
        year ?? 1970,
        (month ?? 1) - 1,
        day ?? 1,
        hours,
        minutes,
    ).toISOString();
}

const timed = (
    id: string,
    title: string,
    day: number,
    from: string,
    to: string,
) => ({
    id,
    title,
    allDay: false,
    start: at(day, from),
    end: at(day, to),
});

const EVENTS: CalendarEventJson[] = [
    timed("standup", "Stand-up", 0, "09:00", "09:30"),
    timed("planning", "Sprint planning", 0, "10:00", "11:30"),
    timed("design", "Design review", 1, "14:00", "15:00"),
    timed("lunch", "Team lunch", 2, "12:00", "13:30"),
    timed("interview", "Interview", 2, "15:00", "16:00"),
    timed("pairing", "Pairing", 3, "09:30", "11:00"),
    timed("retro", "Retrospective", 4, "15:00", "16:00"),
    {
        id: "offsite",
        title: "Offsite",
        allDay: true,
        start: monday(3),
        end: monday(5),
    },
];

// The week starts on Monday, the day the events are counted from. Without
// it the first day comes from the locale, and where that is Sunday the week
// shown on a Sunday is the one after the events.
const SETTINGS: CalendarSettingsJson = { firstDayOfWeek: 1 };

export function TeamWeek() {
    return (
        <div className="h-full p-3">
            <EventCalendar.Template.Simple
                defaultEvents={EVENTS}
                defaultView="week"
                settings={SETTINGS}
                className="h-full"
            />
        </div>
    );
}
