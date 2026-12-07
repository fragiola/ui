import { Component, signal } from "@angular/core";
import { CALENDAR } from "#/components/ui/calendar";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the chosen date and the focus ring take colour. Literal here because
// examples are published source (the code panel shows this file verbatim,
// with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

type PlainDate = { year: number; month: number; day: number };

// Dates are plain `{ year, month, day }` values, with no time zone.
function fromDate(date: Date): PlainDate {
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
    };
}

function addDays(date: PlainDate, days: number): PlainDate {
    return fromDate(new Date(date.year, date.month - 1, date.day + days));
}

function isWeekend(date: PlainDate): boolean {
    const day = new Date(date.year, date.month - 1, date.day).getDay();
    return day === 0 || day === 6;
}

const TODAY = fromDate(new Date());

// The first weekday at least `days` after today.
function weekdayAfter(days: number): PlainDate {
    let date = addDays(TODAY, days);
    while (isWeekend(date)) date = addDays(date, 1);
    return date;
}

const LONG = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });

function format(date: PlainDate): string {
    return LONG.format(new Date(date.year, date.month - 1, date.day));
}

// A delivery date in the default look: the next 60 days, weekends
// unavailable (struck through, focusable, never chosen). The chosen date is
// `checked` (the `ring` box), today is `current`. Then the states a reader
// needs (two months side by side, a disabled calendar), and last the same
// calendar in each surface-ring palette: only the chosen date and the ring
// change.
@Component({
    selector: "example-calendar",
    imports: [CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-start gap-8">
                <div
                    fuiCalendarTemplateSimple
                    [(value)]="date"
                    [min]="today"
                    [max]="inSixtyDays"
                    [isDateUnavailable]="isWeekend"
                ></div>
                <div class="flex max-w-56 flex-col gap-1 pt-1">
                    <span class="text-sm font-medium">Delivery</span>
                    <p class="text-sm text-palette-accent/85">
                        {{ date() ? format(date()!) : "Choose a weekday in the next 60 days." }}
                    </p>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">two months</span>
                <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                    <div fuiCalendarTemplateSimple [visibleMonths]="2" [defaultValue]="inTenDays"></div>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                    <div fuiCalendarTemplateSimple [defaultValue]="today" disabled></div>
                </div>
            </div>

            <!-- the same calendar, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiCalendarTemplateSimple [defaultValue]="tomorrow" [class]="'palette-' + palette"></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class CalendarExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly today = TODAY;
    protected readonly tomorrow = addDays(TODAY, 1);
    protected readonly inTenDays = addDays(TODAY, 10);
    protected readonly inSixtyDays = addDays(TODAY, 60);
    protected readonly isWeekend = isWeekend;
    protected readonly format = format;
    protected readonly date = signal<PlainDate | null>(weekdayAfter(3));
}
