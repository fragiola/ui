import {
    afterNextRender,
    Component,
    ElementRef,
    viewChild,
} from "@angular/core";
import {
    type AnyTypes,
    type CalendarEngineEventOf,
    type CalendarEventJson,
    type CalendarInfoJson,
    type CalendarSettingsJson,
    type EventState,
    injectCalendarRef,
} from "@fragiola/calendar-angular";
import { constraints } from "@fragiola/calendar-angular/constraints";
import { dragAndDrop } from "@fragiola/calendar-angular/drag-and-drop";
import { nowIndicator } from "@fragiola/calendar-angular/now-indicator";
import { resize } from "@fragiola/calendar-angular/resize";
import { selection } from "@fragiola/calendar-angular/selection";
import { BUTTON_GROUP } from "#/components/ui/button-group";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";
import type { ViewOption } from "#/components/ui/event-calendar/controls";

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

const VIEWS: ViewOption[] = [
    { view: "week", label: "Week" },
    { view: "days", days: 3, label: "3 days" },
    { view: "day", label: "Day" },
];

const TIME = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
});

const times = (start: string, end: string) =>
    TIME.formatRange(Date.parse(start), Date.parse(end));

@Component({
    selector: "example-event-calendar-week",
    imports: [EVENT_CALENDAR, BUTTON_GROUP],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div
                fuiEventCalendarRoot
                [defaultEvents]="events"
                [defaultCalendars]="calendars"
                defaultView="week"
                [features]="features"
                [settings]="settings"
                [calendarRef]="calendar"
                (rangeSelect)="create($event)"
                class="h-[560px]"
            >
                <div fuiEventCalendarToolbar>
                    <h2 fuiEventCalendarTitle></h2>
                    <button fuiEventCalendarToday></button>
                    <div fuiButtonGroupRoot>
                        <button fuiEventCalendarPrevious></button>
                        <button fuiEventCalendarNext></button>
                    </div>
                    <div fuiEventCalendarViewSwitch [views]="views"></div>
                </div>
                <div fuiEventCalendarTimeGrid aria-label="Week">
                    <div fuiEventCalendarColumnHeaders>
                        <ng-template let-date>
                            <div fuiEventCalendarColumnHeader [date]="date">{{ header(date) }}</div>
                        </ng-template>
                    </div>
                    <div fuiEventCalendarAllDayRow>
                        <div fuiEventCalendarAllDayLabel></div>
                        <ng-template fuiEventCalendarDays let-day>
                            <div fuiEventCalendarDay [day]="day">
                                <div fuiEventCalendarDayEvents>
                                    <ng-template let-segment>
                                        <div fuiEventCalendarSegment [segment]="segment" [class]="palette"></div>
                                    </ng-template>
                                </div>
                            </div>
                        </ng-template>
                        <div fuiEventCalendarSelection></div>
                    </div>
                    <div fuiEventCalendarScroller #scroller>
                        <div fuiEventCalendarBody>
                            <ng-template fuiEventCalendarSlotRows let-slot>
                                <div fuiEventCalendarSlotRow [slot]="slot">
                                    <div fuiEventCalendarSlotLabel>
                                        @if (slot.time.endsWith(":00")) {
                                            {{ hour(slot.time) }}
                                        }
                                    </div>
                                    <ng-template fuiEventCalendarSlots let-column>
                                        <div fuiEventCalendarSlot [date]="column.date"></div>
                                    </ng-template>
                                </div>
                            </ng-template>
                            <div fuiEventCalendarColumns>
                                <ng-template let-column>
                                    <div fuiEventCalendarColumn [column]="column">
                                        <div fuiEventCalendarBusinessHours></div>
                                        <div fuiEventCalendarColumnEvents>
                                            <!-- a timed event in its calendar's palette: its title, its times, a resize handle at each end -->
                                            <ng-template let-segment>
                                                <div fuiEventCalendarTimeEvent [segment]="segment" [class]="palette">
                                                    @let event = eventOf(segment.eventId);
                                                    <span fuiEventCalendarEventTitle>{{ event?.title }}</span>
                                                    @if (event) {
                                                        <span fuiEventCalendarEventTime>{{ times(event.start, event.end) }}</span>
                                                    }
                                                    <div fuiEventCalendarResizeHandle edge="start"></div>
                                                    <div fuiEventCalendarResizeHandle edge="end"></div>
                                                </div>
                                            </ng-template>
                                        </div>
                                        <div fuiEventCalendarNowIndicator></div>
                                        <div fuiEventCalendarSelection></div>
                                        <div fuiEventCalendarDragPreview>
                                            <ng-template let-state>
                                                <span fuiEventCalendarEventTime>{{ times(state.preview.start, state.preview.end) }}</span>
                                            </ng-template>
                                        </div>
                                    </div>
                                </ng-template>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class EventCalendarWeek {
    protected readonly events = EVENTS;
    protected readonly calendars = CALENDARS;
    protected readonly features = features;
    protected readonly settings = SETTINGS;
    protected readonly views = VIEWS;
    protected readonly palette = palette;
    protected readonly times = times;
    protected readonly calendar = injectCalendarRef<
        AnyTypes,
        typeof features
    >();
    private readonly scroller = viewChild.required<
        string,
        ElementRef<HTMLElement>
    >("scroller", { read: ElementRef });

    constructor() {
        // Opens the grid at 08:00 (the scroll position is the app's).
        afterNextRender(() => {
            const element = this.scroller().nativeElement;
            const eight = element.querySelector<HTMLElement>(
                '[data-time="08:00"]',
            );
            if (eight) element.scrollTop = eight.offsetTop - 8;
        });
    }

    // A selected range becomes an event, then the selection clears.
    protected create(event: CalendarEngineEventOf<"select">): void {
        const model = this.calendar.current?.model;
        if (!model) return;
        model.run("event.add", {
            title: "New event",
            calendarId: "me",
            ...event.range,
        });
        model.run("selection.clear", {});
    }

    protected header(date: string): string {
        const parts = this.calendar.current?.model.get("day-header-by", {
            date,
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected hour(time: string): string {
        const parts = this.calendar.current?.model.get("slot-label-by", {
            time,
            format: { hour: "numeric" },
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected eventOf(eventId: string) {
        return this.calendar.current?.model.get("event-by", { id: eventId });
    }
}
