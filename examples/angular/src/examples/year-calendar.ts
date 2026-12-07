import { Component, signal } from "@angular/core";
import { YEAR_CALENDAR } from "#/components/ui/year-calendar";

type PlainYear = { year: number };

const THIS_YEAR = new Date().getFullYear();

// A graduation year in the default look: a page of 12 years (starting at a
// multiple of 12, so paging never shifts the rows), the chosen one
// `checked`, this year `current`, the years after it disabled (`max`).
@Component({
    selector: "example-year-calendar",
    imports: [YEAR_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-wrap items-start gap-8 bg-palette-base text-palette-contrast">
            <div fuiYearCalendarTemplateSimple [(value)]="year" [max]="thisYear"></div>
            <div class="flex max-w-56 flex-col gap-1 pt-1">
                <span class="text-sm font-medium">Graduation</span>
                <p class="text-sm text-palette-accent/85">
                    {{ year() ? "Class of " + year()!.year + "." : "Choose a year." }}
                </p>
            </div>
        </div>
    `,
})
export default class YearCalendarExample {
    protected readonly thisYear: PlainYear = { year: THIS_YEAR };
    protected readonly year = signal<PlainYear | null>({ year: THIS_YEAR - 4 });
}
