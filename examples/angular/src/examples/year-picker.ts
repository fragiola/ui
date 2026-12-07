import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { YEAR_CALENDAR } from "#/components/ui/year-calendar";
import { YEAR_PICKER } from "#/components/ui/year-picker";

type Value = { year: number };

// A car's model year: the trigger opens a page of 12 years, a choice sets
// the year and closes the popup. The form submits `2024`.
@Component({
    selector: "example-year-picker",
    imports: [FIELD, YEAR_CALENDAR, YEAR_PICKER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="year-picker-label">Model year</label>
                <ng-container fuiYearPickerRoot [(value)]="value" name="year-picker">
                    <button
                        fuiYearPickerTrigger
                        id="year-picker-trigger"
                        aria-labelledby="year-picker-label year-picker-trigger"
                    >
                        @if (value(); as model) {
                            {{ model.year }}
                        } @else {
                            <span class="text-palette-accent/85">Pick</span>
                        }
                    </button>
                    <ng-template fuiYearPickerContent aria-label="Choose model year">
                        <div fuiYearCalendarTemplateSimple></div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class YearPickerExample {
    protected readonly value = signal<Value | null>({ year: 2024 });
}
