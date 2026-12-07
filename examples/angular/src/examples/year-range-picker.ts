import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { YEAR_RANGE_CALENDAR } from "#/components/ui/year-range-calendar";
import { YEAR_RANGE_PICKER } from "#/components/ui/year-range-picker";

type Value = { start: { year: number }; end: { year: number } };

// A span of seasons: two choices in the popup make the range of years; the
// form submits the interval (`2019/2023`).
@Component({
    selector: "example-year-range-picker",
    imports: [FIELD, YEAR_RANGE_CALENDAR, YEAR_RANGE_PICKER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="year-range-picker-label">Seasons</label>
                <ng-container fuiYearRangePickerRoot [(value)]="value" name="year-range-picker">
                    <button
                        fuiYearRangePickerTrigger
                        id="year-range-picker-trigger"
                        aria-labelledby="year-range-picker-label year-range-picker-trigger"
                    >
                        @if (value(); as span) {
                            {{ span.start.year + " – " + span.end.year }}
                        } @else {
                            <span class="text-palette-accent/85">Pick</span>
                        }
                    </button>
                    <ng-template fuiYearRangePickerContent aria-label="Choose seasons">
                        <div fuiYearRangeCalendarTemplateSimple></div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class YearRangePickerExample {
    protected readonly value = signal<Value | null>({
        start: { year: 2019 },
        end: { year: 2023 },
    });
}
