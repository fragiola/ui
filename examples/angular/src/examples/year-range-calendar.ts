import { Component, signal } from "@angular/core";
import { YEAR_RANGE_CALENDAR } from "#/components/ui/year-range-calendar";

type PlainYear = { year: number };
type YearRange = { start: PlainYear; end: PlainYear };

const THIS_YEAR = new Date().getFullYear();

// A chart's span in the default look: two choices make the range, the ends
// `checked`, the years between the Calendar's `soft` band; the years after
// this one are disabled (`max`).
@Component({
    selector: "example-year-range-calendar",
    imports: [YEAR_RANGE_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-wrap items-start gap-8 bg-palette-base text-palette-contrast">
            <div fuiYearRangeCalendarTemplateSimple [(value)]="range" [max]="thisYear"></div>
            <div class="flex max-w-56 flex-col gap-1 pt-1">
                <span class="text-sm font-medium">Revenue chart</span>
                <p class="text-sm text-palette-accent/85">
                    {{ range() ? "From " + range()!.start.year + " to " + range()!.end.year + "." : "Choose the first year, then the last." }}
                </p>
            </div>
        </div>
    `,
})
export default class YearRangeCalendarExample {
    protected readonly thisYear: PlainYear = { year: THIS_YEAR };
    protected readonly range = signal<YearRange | null>({
        start: { year: THIS_YEAR - 6 },
        end: { year: THIS_YEAR - 1 },
    });
}
