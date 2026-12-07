import { Component } from "@angular/core";
import {
    type AnyTypes,
    type CalendarEventJson,
    type CalendarInfoJson,
    type CalendarSettingsJson,
    type EventState,
    injectCalendarRef,
} from "@fragiola/calendar-angular";
import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
import { selection } from "@fragiola/calendar-angular/selection";
import { BUTTON_GROUP } from "#/components/ui/button-group";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";

// A month composed from the parts: each calendar's events in its palette
// (the event part's `class` function returns a palette class, never a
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

const SETTINGS: CalendarSettingsJson = {
    dayMaxEvents: "auto",
    weekNumbers: "iso",
};

@Component({
    selector: "example-event-calendar-month",
    imports: [EVENT_CALENDAR, BUTTON_GROUP],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div
                fuiEventCalendarRoot
                [defaultEvents]="events"
                [defaultCalendars]="calendars"
                defaultView="month"
                [features]="features"
                [settings]="settings"
                weekNumberColumn
                [calendarRef]="calendar"
                class="h-[560px]"
            >
                <div fuiEventCalendarToolbar>
                    <h2 fuiEventCalendarTitle></h2>
                    <button fuiEventCalendarToday></button>
                    <div fuiButtonGroupRoot>
                        <button fuiEventCalendarPrevious aria-label="Previous month"></button>
                        <button fuiEventCalendarNext aria-label="Next month"></button>
                    </div>
                </div>
                <div fuiEventCalendarDayGrid aria-label="Month">
                    <div fuiEventCalendarColumnHeaders>
                        <ng-template let-date>
                            <div fuiEventCalendarColumnHeader [date]="date">{{ weekday(date) }}</div>
                        </ng-template>
                    </div>
                    <ng-template fuiEventCalendarWeeks let-week>
                        <div fuiEventCalendarWeek [week]="week">
                            <div fuiEventCalendarWeekNumber #number="fuiEventCalendarWeekNumber">{{ number.state()?.weekNumber }}</div>
                            <ng-template fuiEventCalendarDays let-day>
                                <div fuiEventCalendarDay [day]="day">
                                    <div fuiEventCalendarDayHeader>
                                        <span fuiEventCalendarDayNumber [day]="day"></span>
                                        <!-- what "+N more" opens: the day's hidden events, each in its palette -->
                                        <ng-template fuiEventCalendarMorePopover let-state>
                                            <h3 fuiEventCalendarListHeading>{{ longDay(state.date) }}</h3>
                                            @for (id of state.hiddenOccurrenceIds; track id) {
                                                <span
                                                    class="truncate rounded-md bg-palette-soft px-2 py-1 text-xs font-medium text-palette-accent"
                                                    [class]="paletteOfOccurrence(id)"
                                                    >{{ titleOfOccurrence(id) }}</span
                                                >
                                            }
                                        </ng-template>
                                    </div>
                                    <div fuiEventCalendarDayEvents>
                                        <!-- an event in its calendar's palette -->
                                        <ng-template let-segment>
                                            <div fuiEventCalendarSegment [segment]="segment" [class]="palette">
                                                <span fuiEventCalendarEventTitle>{{ titleOf(segment.eventId) }}</span>
                                            </div>
                                        </ng-template>
                                    </div>
                                </div>
                            </ng-template>
                            <div fuiEventCalendarSelection></div>
                            <div fuiEventCalendarDragPreview></div>
                        </div>
                    </ng-template>
                </div>
            </div>
        </div>
    `,
})
export default class EventCalendarMonth {
    protected readonly events = EVENTS;
    protected readonly calendars = CALENDARS;
    protected readonly features = features;
    protected readonly settings = SETTINGS;
    protected readonly palette = palette;
    protected readonly calendar = injectCalendarRef<
        AnyTypes,
        typeof features
    >();

    /** A weekday's header (`injectDayHeader`'s parts), as text. */
    protected weekday(date: string): string {
        const parts = this.calendar.current?.model.get("day-header-by", {
            date,
            format: { weekday: "short" },
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected longDay(date: string): string {
        const parts = this.calendar.current?.model.get("day-header-by", {
            date,
            format: { weekday: "long", month: "long", day: "numeric" },
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected titleOf(eventId: string): string | undefined {
        return this.calendar.current?.model.get("event-by", { id: eventId })
            ?.title;
    }

    #eventOf(occurrenceId: string) {
        const model = this.calendar.current?.model;
        const eventId =
            model?.get("occurrence-by", { id: occurrenceId })?.eventId ?? "";
        return model?.get("event-by", { id: eventId });
    }

    protected titleOfOccurrence(occurrenceId: string): string | undefined {
        return this.#eventOf(occurrenceId)?.title;
    }

    protected paletteOfOccurrence(occurrenceId: string): string {
        return PALETTES[this.#eventOf(occurrenceId)?.calendarId ?? ""] ?? "";
    }
}
