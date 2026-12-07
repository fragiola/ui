import { Component, signal } from "@angular/core";
import { RANGE_CALENDAR } from "#/components/ui/range-calendar";

type PlainDate = { year: number; month: number; day: number };
type DateRange = { start: PlainDate; end: PlainDate };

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

function nights(range: DateRange): number {
    const start = new Date(
        range.start.year,
        range.start.month - 1,
        range.start.day,
    );
    const end = new Date(range.end.year, range.end.month - 1, range.end.day);
    return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

const TODAY = fromDate(new Date());

const SHORT = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
});

function format(date: PlainDate): string {
    return SHORT.format(new Date(date.year, date.month - 1, date.day));
}

// A stay in the default look: check-in and check-out across two months. The
// ends are `checked` (the `ring` box) and the nights between are one `soft`
// band joined to them, rounded at a week's ends; while a new range is being
// chosen, the half-`soft` preview follows the pointer. Then the same range
// right to left, where the band joins the other way.
@Component({
    selector: "example-range-calendar",
    imports: [RANGE_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-col gap-3">
                <div fuiRangeCalendarTemplateSimple [visibleMonths]="2" [(value)]="range" [min]="today"></div>
                <p class="text-sm text-palette-accent/85">
                    @if (range(); as stay) {
                        {{ format(stay.start) }} – {{ format(stay.end) }}, {{ nights(stay) }} nights
                    } @else {
                        Choose check-in, then check-out.
                    }
                </p>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">rtl</span>
                <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                    <div dir="rtl" lang="he-IL">
                        <div fuiRangeCalendarTemplateSimple locale="he-IL" [defaultValue]="hebrewStay"></div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class RangeCalendarExample {
    protected readonly today = TODAY;
    protected readonly hebrewStay: DateRange = {
        start: addDays(TODAY, 2),
        end: addDays(TODAY, 9),
    };
    protected readonly format = format;
    protected readonly nights = nights;
    protected readonly range = signal<DateRange | null>({
        start: addDays(TODAY, 5),
        end: addDays(TODAY, 12),
    });
}
