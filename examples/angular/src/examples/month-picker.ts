import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { MONTH_CALENDAR } from "#/components/ui/month-calendar";
import { MONTH_PICKER } from "#/components/ui/month-picker";

type Value = { year: number; month: number };

const MONTH = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
});

// A billing month: the trigger opens a page of months, a choice sets the
// month, closes the popup and returns the focus to the trigger. The form
// submits `2026-10`.
@Component({
    selector: "example-month-picker",
    imports: [FIELD, MONTH_CALENDAR, MONTH_PICKER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="month-picker-label">Billing month</label>
                <ng-container fuiMonthPickerRoot [(value)]="value" name="month-picker">
                    <button
                        fuiMonthPickerTrigger
                        id="month-picker-trigger"
                        aria-labelledby="month-picker-label month-picker-trigger"
                    >
                        @if (value(); as month) {
                            {{ format(month) }}
                        } @else {
                            <span class="text-palette-accent/85">Pick</span>
                        }
                    </button>
                    <ng-template fuiMonthPickerContent aria-label="Choose billing month">
                        <div fuiMonthCalendarTemplateSimple></div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class MonthPickerExample {
    protected readonly value = signal<Value | null>({ year: 2026, month: 10 });
    protected format(value: Value): string {
        return MONTH.format(new Date(value.year, value.month - 1));
    }
}
