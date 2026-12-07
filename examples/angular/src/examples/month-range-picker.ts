import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { MONTH_RANGE_CALENDAR } from "#/components/ui/month-range-calendar";
import { MONTH_RANGE_PICKER } from "#/components/ui/month-range-picker";

type Month = { year: number; month: number };
type Value = { start: Month; end: Month };

const MONTH = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
});

function format(month: Month): string {
    return MONTH.format(new Date(month.year, month.month - 1));
}

// A season of months: two choices in the popup make the range, the months
// between the Calendar's band; the form submits the interval
// (`2027-04/2027-09`).
@Component({
    selector: "example-month-range-picker",
    imports: [FIELD, MONTH_RANGE_CALENDAR, MONTH_RANGE_PICKER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="month-range-picker-label">Season</label>
                <ng-container fuiMonthRangePickerRoot [(value)]="value" name="month-range-picker">
                    <button
                        fuiMonthRangePickerTrigger
                        id="month-range-picker-trigger"
                        aria-labelledby="month-range-picker-label month-range-picker-trigger"
                    >
                        @if (value(); as season) {
                            {{ format(season.start) + " – " + format(season.end) }}
                        } @else {
                            <span class="text-palette-accent/85">Pick</span>
                        }
                    </button>
                    <ng-template fuiMonthRangePickerContent aria-label="Choose season">
                        <div fuiMonthRangeCalendarTemplateSimple></div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class MonthRangePickerExample {
    protected readonly format = format;
    protected readonly value = signal<Value | null>({
        start: { year: 2027, month: 4 },
        end: { year: 2027, month: 9 },
    });
}
