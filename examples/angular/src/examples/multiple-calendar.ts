import { Component, signal } from "@angular/core";
import { MULTIPLE_CALENDAR } from "#/components/ui/multiple-calendar";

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

const TODAY = fromDate(new Date());

const SHORT = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
});

function format(date: PlainDate): string {
    return SHORT.format(new Date(date.year, date.month - 1, date.day));
}

// Days off in the default look: a press, Enter or Space toggles a date, and
// each chosen date is `checked` (the `ring` box) on its own — two chosen
// neighbours are two boxes, never a range. Then the cap a reader needs:
// `maxSelected` refuses a fourth date until one is removed.
@Component({
    selector: "example-multiple-calendar",
    imports: [MULTIPLE_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-start gap-8">
                <div fuiMultipleCalendarTemplateSimple [(value)]="days" [min]="today" name="days-off"></div>
                <div class="flex max-w-56 flex-col gap-1 pt-1">
                    <span class="text-sm font-medium">Days off (<ng-container>{{ days().length }}</ng-container>)</span>
                    <p class="text-sm text-palette-accent/85">
                        {{ days().length ? list(days()) : "Choose the days you will be away." }}
                    </p>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">maxSelected={{ "{" }}3{{ "}" }}</span>
                <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                    <div fuiMultipleCalendarTemplateSimple [maxSelected]="3" [defaultValue]="capped"></div>
                </div>
            </div>
        </div>
    `,
})
export default class MultipleCalendarExample {
    protected readonly today = TODAY;
    protected readonly capped = [
        addDays(TODAY, 1),
        addDays(TODAY, 4),
        addDays(TODAY, 6),
    ];
    protected readonly days = signal<PlainDate[]>([
        addDays(TODAY, 2),
        addDays(TODAY, 3),
        addDays(TODAY, 9),
    ]);
    protected list(days: PlainDate[]): string {
        return days.map(format).join(", ");
    }
}
