import { Component, signal } from "@angular/core";
import { DATE_RANGE_PICKER_INPUT } from "#/components/ui/date-range-picker-input";
import { FIELD } from "#/components/ui/field";
import { RANGE_CALENDAR } from "#/components/ui/range-calendar";

type PlainDate = { year: number; month: number; day: number };
type DateRange = { start: PlainDate; end: PlainDate };

// A stay typed or picked: check-in and check-out are two ends' segments in
// one field row (each named by its own Segments), one sequence across both;
// the trigger opens a two-month range calendar whose choice fills both ends.
@Component({
    selector: "example-date-range-picker-input",
    imports: [DATE_RANGE_PICKER_INPUT, FIELD, RANGE_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-sm">
                <label fuiFieldLabel id="stay-label">Stay</label>
                <ng-container fuiDateRangePickerInputRoot [(value)]="stay" name="stay">
                    <div fuiFieldRow>
                        <div
                            fuiDateRangePickerInputSegments
                            range="start"
                            id="stay-start"
                            aria-label="Check-in"
                            aria-labelledby="stay-label stay-start"
                        ></div>
                        <span fuiDateRangePickerInputSeparator></span>
                        <div
                            fuiDateRangePickerInputSegments
                            range="end"
                            id="stay-end"
                            aria-label="Check-out"
                            aria-labelledby="stay-label stay-end"
                        ></div>
                        <button fuiDateRangePickerInputTrigger></button>
                    </div>
                    <ng-template fuiDateRangePickerInputContent aria-label="Choose stay">
                        <div fuiRangeCalendarTemplateSimple [visibleMonths]="2"></div>
                    </ng-template>
                </ng-container>
                <p fuiFieldDescription>
                    {{ stay() ? "Check-in from 3 pm, check-out by 11 am." : "Type both dates, or pick them." }}
                </p>
            </div>
        </div>
    `,
})
export default class DateRangePickerInputExample {
    protected readonly stay = signal<DateRange | null>({
        start: { year: 2027, month: 7, day: 3 },
        end: { year: 2027, month: 7, day: 10 },
    });
}
