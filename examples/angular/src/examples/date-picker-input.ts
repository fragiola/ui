import { Component, signal } from "@angular/core";
import { CALENDAR } from "#/components/ui/calendar";
import { DATE_PICKER_INPUT } from "#/components/ui/date-picker-input";
import { FIELD } from "#/components/ui/field";

type PlainDate = { year: number; month: number; day: number };

const LONG = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });

// An arrival date typed or picked: the segments are the Date Field's, the
// trigger an icon button inside the same field row. Typing a complete,
// valid date sets the value (and the calendar opens on it); choosing a day
// in the calendar fills the segments. Both are one value and one form input.
@Component({
    selector: "example-date-picker-input",
    imports: [CALENDAR, DATE_PICKER_INPUT, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="arrival-label">Arrival</label>
                <ng-container fuiDatePickerInputRoot [(value)]="arrival" name="arrival">
                    <div fuiFieldRow>
                        <div fuiDatePickerInputSegments aria-labelledby="arrival-label"></div>
                        <button fuiDatePickerInputTrigger></button>
                    </div>
                    <ng-template fuiDatePickerInputContent aria-label="Choose arrival date">
                        <div fuiCalendarTemplateSimple></div>
                    </ng-template>
                </ng-container>
                <p fuiFieldDescription>
                    {{ arrival() ? format(arrival()!) : "Type a complete date, or pick one." }}
                </p>
            </div>
        </div>
    `,
})
export default class DatePickerInputExample {
    protected readonly arrival = signal<PlainDate | null>({
        year: 2027,
        month: 4,
        day: 18,
    });
    protected format(date: PlainDate): string {
        return LONG.format(new Date(date.year, date.month - 1, date.day));
    }
}
