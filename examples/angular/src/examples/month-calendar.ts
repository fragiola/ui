import { Component, signal } from "@angular/core";
import { MONTH_CALENDAR } from "#/components/ui/month-calendar";

type PlainYearMonth = { year: number; month: number };

const NOW = new Date();
const THIS_MONTH: PlainYearMonth = {
    year: NOW.getFullYear(),
    month: NOW.getMonth() + 1,
};

const LONG = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
});

// A billing month in the default look: the months of a year in three
// columns, the chosen one `checked`, this month `current`, the months after
// it disabled (`max`). Then the cells a reader needs: four columns, and a
// month that cannot be chosen (`isUnavailable`, struck through).
@Component({
    selector: "example-month-calendar",
    imports: [MONTH_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-start gap-8">
                <div fuiMonthCalendarTemplateSimple [(value)]="month" [max]="thisMonth"></div>
                <div class="flex max-w-56 flex-col gap-1 pt-1">
                    <span class="text-sm font-medium">Invoice</span>
                    <p class="text-sm text-palette-accent/85">
                        {{ month() ? "Billed for " + format(month()!) + "." : "Choose a month." }}
                    </p>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">columns={{ "{" }}4{{ "}" }}, isUnavailable</span>
                <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
                    <div fuiMonthCalendarTemplateSimple [columns]="4" [isUnavailable]="isAugust"></div>
                </div>
            </div>
        </div>
    `,
})
export default class MonthCalendarExample {
    protected readonly thisMonth = THIS_MONTH;
    protected readonly month = signal<PlainYearMonth | null>({
        ...THIS_MONTH,
        month: THIS_MONTH.month === 1 ? 1 : THIS_MONTH.month - 1,
    });
    protected isAugust(item: PlainYearMonth): boolean {
        return item.month === 8;
    }
    protected format(month: PlainYearMonth): string {
        return LONG.format(new Date(month.year, month.month - 1));
    }
}
