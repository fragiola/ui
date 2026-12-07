import { Component } from "@angular/core";
import type {
    CalendarEventJson,
    CalendarSettingsJson,
} from "@fragiola/calendar-angular";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";

// An event calendar in one line: EventCalendarTemplateSimple draws the
// toolbar (the title, Today, Previous and Next, the view switch) above the
// view shown — a month, a week, a day or a list. Drag an event to move it,
// pull its edge to resize it, press and drag over days or slots to select
// a range; the arrows walk the days and slots, Enter reaches a day's
// events. The events are data: their titles are the only text they show.

// This week's Monday, so the events are always in view.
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

const EVENTS: CalendarEventJson[] = [
    {
        id: "planning",
        title: "Sprint planning",
        allDay: false,
        start: at(0, "09:30"),
        end: at(0, "11:00"),
    },
    {
        id: "design",
        title: "Design review",
        allDay: false,
        start: at(1, "14:00"),
        end: at(1, "15:00"),
    },
    {
        id: "lunch",
        title: "Team lunch",
        allDay: false,
        start: at(2, "12:00"),
        end: at(2, "13:30"),
    },
    {
        id: "interview",
        title: "Interview",
        allDay: false,
        start: at(2, "16:00"),
        end: at(2, "17:00"),
    },
    {
        id: "offsite",
        title: "Offsite",
        allDay: true,
        start: monday(3),
        end: monday(5),
    },
    {
        id: "retro",
        title: "Retrospective",
        allDay: false,
        start: at(4, "15:00"),
        end: at(4, "16:00"),
    },
    {
        id: "release",
        title: "Release 2.4",
        allDay: true,
        start: monday(8),
        end: monday(9),
    },
];

// The week starts on Monday, the day the events are counted from. Without
// it the first day comes from the locale, and where that is Sunday the week
// shown on a Sunday is the one after the events.
const SETTINGS: CalendarSettingsJson = { firstDayOfWeek: 1 };

@Component({
    selector: "example-event-calendar",
    imports: [EVENT_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div
                fuiEventCalendarTemplateSimple
                [defaultEvents]="events"
                defaultView="week"
                [settings]="settings"
                class="h-[560px]"
            ></div>
        </div>
    `,
})
export default class EventCalendarExample {
    protected readonly events = EVENTS;
    protected readonly settings = SETTINGS;
}
