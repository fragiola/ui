import { Component, signal } from "@angular/core";
import { DATE_RANGE_FIELD } from "#/components/ui/date-range-field";
import { FIELD } from "#/components/ui/field";

type PlainDate = { year: number; month: number; day: number };
type DateRange = { start: PlainDate; end: PlainDate };

const SHORT = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function format(date: PlainDate): string {
    return SHORT.format(new Date(date.year, date.month - 1, date.day));
}

// A trip in the default look: one row holds both ends, each end named by its
// own Input (`aria-label`), the dash between them hidden from assistive
// technology. A completed start goes on into the end. Then the state a
// reader needs: an end before the start makes the range invalid, every
// segment `palette-danger` by inheritance.
@Component({
    selector: "example-date-range-field",
    imports: [DATE_RANGE_FIELD, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-sm">
                <label fuiFieldLabel id="trip-label">Trip</label>
                <div fuiFieldRow>
                    <div fuiDateRangeFieldRoot [(value)]="range" startName="from" endName="to">
                        <div
                            fuiDateRangeFieldInput
                            range="start"
                            id="trip-start"
                            aria-label="Departure"
                            aria-labelledby="trip-label trip-start"
                        ></div>
                        <span fuiDateRangeFieldSeparator></span>
                        <div
                            fuiDateRangeFieldInput
                            range="end"
                            id="trip-end"
                            aria-label="Return"
                            aria-labelledby="trip-label trip-end"
                        ></div>
                    </div>
                </div>
                <p fuiFieldDescription>
                    {{ range() ? format(range()!.start) + " to " + format(range()!.end) : "Type the departure, then the return." }}
                </p>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">invalid: the end before the start</span>
                <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
                    <div fuiFieldRow class="max-w-sm">
                        <div fuiDateRangeFieldRoot [defaultValue]="backwards">
                            <div fuiDateRangeFieldInput range="start" aria-label="Start date"></div>
                            <span fuiDateRangeFieldSeparator></span>
                            <div fuiDateRangeFieldInput range="end" aria-label="End date"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class DateRangeFieldExample {
    protected readonly format = format;
    protected readonly backwards: DateRange = {
        start: { year: 2027, month: 5, day: 20 },
        end: { year: 2027, month: 5, day: 12 },
    };
    protected readonly range = signal<DateRange | null>({
        start: { year: 2027, month: 3, day: 8 },
        end: { year: 2027, month: 3, day: 15 },
    });
}
