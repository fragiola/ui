import { Component, Directive, effect } from "@angular/core";
import {
    type AnyTypes,
    type CalendarEventJson,
    type CalendarSettingsJson,
    injectCalendar,
    injectCalendarRef,
} from "@fragiola/calendar-angular";
import {
    type EventSourcesFeature,
    eventSources,
} from "@fragiola/calendar-angular/event-sources";
import { BUTTON_GROUP } from "#/components/ui/button-group";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";

// A list view whose events come from a server: the agenda of the month,
// each day under its heading and each event as a row, the time before the
// title. The events are fetched as the view moves (`eventSources()` says
// which days are missing; the fetching is the app's, here a fake server
// that answers after a delay) and EventCalendarLoading spins meanwhile.
// Go to the next month: its days load. A month with no events shows Empty.

const features = [eventSources()] as const;

const pad = (n: number) => String(n).padStart(2, "0");

const MEETINGS = [
    { title: "Stand-up", start: "09:00", end: "09:15" },
    { title: "Customer call", start: "11:00", end: "12:00" },
    { title: "Code review", start: "14:00", end: "15:00" },
];

// The fake server: a few meetings on some weekdays of the range, the same
// ones for the same days, after 600ms. Nothing after next month.
function fetchEvents(
    sourceId: string,
    range: { start: string; end: string },
): Promise<CalendarEventJson[]> {
    return new Promise((resolve) => {
        window.setTimeout(() => {
            const events: CalendarEventJson[] = [];
            const today = new Date();
            const last = new Date(today.getFullYear(), today.getMonth() + 2, 1);
            const date = new Date(`${range.start}T00:00:00`);
            while (date < new Date(`${range.end}T00:00:00`) && date < last) {
                const weekday = date.getDay();
                const iso = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
                MEETINGS.forEach((meeting, index) => {
                    if (weekday === 0 || weekday === 6) return;
                    if ((date.getDate() + index) % 3 !== 0) return;
                    events.push({
                        id: `${sourceId}-${iso}-${index}`,
                        title: meeting.title,
                        allDay: false,
                        start: new Date(
                            `${iso}T${meeting.start}:00`,
                        ).toISOString(),
                        end: new Date(`${iso}T${meeting.end}:00`).toISOString(),
                    });
                });
                date.setDate(date.getDate() + 1);
            }
            resolve(events);
        }, 600);
    });
}

// Fetches what the view is missing, after every change of the model.
@Directive({ selector: "[exampleFetchMissing]" })
class FetchMissing {
    readonly #model = injectCalendar<AnyTypes, readonly [EventSourcesFeature]>()
        .model;

    constructor() {
        effect((onCleanup) => {
            const model = this.#model();
            const fetchMissing = () => {
                for (const { sourceId, range } of model.get(
                    "ranges-to-fetch",
                    {},
                )) {
                    model.run("event-sources.set-loading", {
                        sourceId,
                        range,
                        loading: true,
                    });
                    fetchEvents(sourceId, range).then((events) => {
                        model.run("event-sources.receive", {
                            sourceId,
                            range,
                            events,
                        });
                        model.run("event-sources.set-loading", {
                            sourceId,
                            range,
                            loading: false,
                        });
                    });
                }
            };
            fetchMissing();
            onCleanup(model.subscribe(fetchMissing));
        });
    }
}

const SETTINGS: CalendarSettingsJson = { eventSources: [{ id: "team" }] };

const TIME = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
});

@Component({
    selector: "example-event-calendar-list",
    imports: [EVENT_CALENDAR, BUTTON_GROUP, FetchMissing],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div
                fuiEventCalendarRoot
                defaultView="list"
                [features]="features"
                [settings]="settings"
                [calendarRef]="calendar"
                class="h-[480px]"
            >
                <ng-container exampleFetchMissing />
                <div fuiEventCalendarToolbar>
                    <h2 fuiEventCalendarTitle></h2>
                    <span fuiEventCalendarLoading></span>
                    <button fuiEventCalendarToday></button>
                    <div fuiButtonGroupRoot>
                        <button fuiEventCalendarPrevious aria-label="Previous month"></button>
                        <button fuiEventCalendarNext aria-label="Next month"></button>
                    </div>
                </div>
                <div fuiEventCalendarList #list="fuiEventCalendarList">
                    @if (list.state().empty) {
                        <p fuiEventCalendarEmpty>No meetings</p>
                    } @else {
                        <ng-template fuiEventCalendarListDays let-day>
                            <section>
                                <h3 fuiEventCalendarListHeading>{{ heading(day.date) }}</h3>
                                <div fuiEventCalendarListDay [day]="day">
                                    <!-- an event as a row: its times, then its title -->
                                    <ng-template let-item>
                                        <div fuiEventCalendarListEvent [item]="item">
                                            @let event = eventOf(item.eventId);
                                            <span fuiEventCalendarEventTime class="w-32 shrink-0">{{
                                                event ? time(event.start, event.end) : ""
                                            }}</span>
                                            <span fuiEventCalendarEventTitle>{{ event?.title }}</span>
                                        </div>
                                    </ng-template>
                                </div>
                            </section>
                        </ng-template>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class EventCalendarList {
    protected readonly features = features;
    protected readonly settings = SETTINGS;
    protected readonly calendar = injectCalendarRef<
        AnyTypes,
        typeof features
    >();

    protected heading(date: string): string {
        const parts = this.calendar.current?.model.get("day-header-by", {
            date,
            format: { weekday: "long", month: "long", day: "numeric" },
        });
        return (parts ?? []).map((part) => part.value).join("");
    }

    protected eventOf(eventId: string) {
        return this.calendar.current?.model.get("event-by", { id: eventId });
    }

    protected time(start: string, end: string): string {
        return TIME.formatRange(Date.parse(start), Date.parse(end));
    }
}
