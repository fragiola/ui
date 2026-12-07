import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { TIME_RANGE_FIELD } from "#/components/ui/time-range-field";

type PlainTime = {
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
};
type TimeRange = { start: PlainTime; end: PlainTime };

function minutes(range: TimeRange): number {
    return (
        range.end.hour * 60 +
        range.end.minute -
        (range.start.hour * 60 + range.start.minute)
    );
}

// Opening hours in the default look: one row, two ends, each named by its own
// Input; an end before the start makes the range invalid (`palette-danger`
// by inheritance).
@Component({
    selector: "example-time-range-field",
    imports: [FIELD, TIME_RANGE_FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-sm">
                <label fuiFieldLabel id="hours-label">Opening hours</label>
                <div fuiFieldRow>
                    <div fuiTimeRangeFieldRoot [(value)]="range">
                        <div
                            fuiTimeRangeFieldInput
                            range="start"
                            id="hours-start"
                            aria-label="Opens"
                            aria-labelledby="hours-label hours-start"
                        ></div>
                        <span fuiTimeRangeFieldSeparator></span>
                        <div
                            fuiTimeRangeFieldInput
                            range="end"
                            id="hours-end"
                            aria-label="Closes"
                            aria-labelledby="hours-label hours-end"
                        ></div>
                    </div>
                </div>
                <p fuiFieldDescription>
                    {{ range() ? "Open " + hours(range()!) + " h " + (minutes(range()!) % 60) + " min a day." : "Type the opening and the closing time." }}
                </p>
            </div>
        </div>
    `,
})
export default class TimeRangeFieldExample {
    protected readonly minutes = minutes;
    protected readonly range = signal<TimeRange | null>({
        start: { hour: 9, minute: 0, second: 0, millisecond: 0 },
        end: { hour: 17, minute: 30, second: 0, millisecond: 0 },
    });
    protected hours(range: TimeRange): number {
        return Math.floor(minutes(range) / 60);
    }
}
