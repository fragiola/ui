import { Component, computed, signal } from "@angular/core";
import type {
    CalendarEventJson,
    CalendarSettingsJson,
} from "@fragiola/calendar-angular";
import { EVENT_CALENDAR } from "#/components/ui/event-calendar";
import type { ViewOption } from "#/components/ui/event-calendar/controls";
import { FIELD } from "#/components/ui/field";
import { SELECT } from "#/components/ui/select";

// A time zone switch: the calendar shows its events in the zone picked
// (the `timeZone` setting), so a call fixed in São Paulo moves across the
// grid as the zone changes, and so do its times. Template.Simple takes the
// settings; the Select is the registry's.

const ZONES = {
    "America/Sao_Paulo": "São Paulo",
    "America/New_York": "New York",
    "Europe/Lisbon": "Lisbon",
    "Asia/Tokyo": "Tokyo",
};

type Zone = keyof typeof ZONES;

// A wall-clock time in São Paulo (UTC−3) on a day of this week, Monday first.
function saoPaulo(offset: number, time: string): string {
    // Today's date in São Paulo, the calendar's opening zone (not the
    // browser's): near midnight UTC the two are on different days, and the
    // week the calendar opens on would not hold the events.
    const [year = 0, month = 1, date = 1] = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo",
    })
        .format(new Date())
        .split("-")
        .map(Number);
    const today = new Date(Date.UTC(year, month - 1, date));
    const day = new Date(
        Date.UTC(
            year,
            month - 1,
            date - ((today.getUTCDay() + 6) % 7) + offset,
        ),
    );
    return `${day.toISOString().slice(0, 10)}T${time}:00-03:00`;
}

const EVENTS: CalendarEventJson[] = [
    {
        id: "sync",
        title: "Global sync",
        allDay: false,
        start: saoPaulo(1, "09:00"),
        end: saoPaulo(1, "10:00"),
    },
    {
        id: "review",
        title: "Quarterly review",
        allDay: false,
        start: saoPaulo(2, "14:00"),
        end: saoPaulo(2, "15:30"),
    },
    {
        id: "handoff",
        title: "Handoff",
        allDay: false,
        start: saoPaulo(3, "18:00"),
        end: saoPaulo(3, "18:30"),
    },
];

const VIEWS: ViewOption[] = [
    { view: "week", label: "Week" },
    { view: "day", label: "Day" },
];

@Component({
    selector: "example-event-calendar-time-zones",
    imports: [EVENT_CALENDAR, FIELD, SELECT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="w-48">
                <label fuiFieldLabel>Time zone</label>
                <ng-container fuiSelectRoot [items]="items" [value]="zone()" (valueChange)="pick($event)">
                    <button fuiSelectTrigger>
                        <span fuiSelectValue></span>
                    </button>
                    <ng-template fuiSelectContent>
                        @for (item of items; track item.value) {
                            <div fuiSelectItem [value]="item.value">{{ item.label }}</div>
                        }
                    </ng-template>
                </ng-container>
            </div>
            <div
                fuiEventCalendarTemplateSimple
                [defaultEvents]="events"
                defaultView="week"
                [settings]="settings()"
                [views]="views"
                class="h-[480px]"
            ></div>
        </div>
    `,
})
export default class EventCalendarTimeZones {
    protected readonly events = EVENTS;
    protected readonly views = VIEWS;
    protected readonly items = Object.entries(ZONES).map(([value, label]) => ({
        value,
        label,
    }));
    protected readonly zone = signal<Zone>("America/Sao_Paulo");
    protected readonly settings = computed<CalendarSettingsJson>(() => ({
        timeZone: this.zone(),
        firstDayOfWeek: 1,
    }));

    protected pick(value: unknown): void {
        if (typeof value === "string" && value in ZONES)
            this.zone.set(value as Zone);
    }
}
