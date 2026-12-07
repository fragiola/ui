import { Component, signal } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { TIME_FIELD } from "#/components/ui/time-field";

type PlainTime = {
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
};

// A reminder's time in the default look: hours, minutes and, on the
// locale's 12-hour clock, the day period (type `a` or `p`). Then the clocks
// a reader needs: 24 hours with seconds, and a range of opening hours
// (`min`/`max`) that a later time leaves invalid.
@Component({
    selector: "example-time-field",
    imports: [FIELD, TIME_FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="reminder-label">Reminder</label>
                <div fuiFieldRow>
                    <div fuiTimeFieldRoot [(value)]="time">
                        <div fuiTimeFieldInput aria-labelledby="reminder-label"></div>
                    </div>
                </div>
                <p fuiFieldDescription>
                    {{ time() ? "Every day at " + pad(time()!.hour) + ":" + pad(time()!.minute) + "." : "Choose a time." }}
                </p>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
                    <div fuiFieldRoot class="w-48">
                        <label fuiFieldLabel id="lap-label">Lap time</label>
                        <div fuiFieldRow>
                            <div fuiTimeFieldRoot [hourCycle]="24" granularity="second" [defaultValue]="lap">
                                <div fuiTimeFieldInput aria-labelledby="lap-label"></div>
                            </div>
                        </div>
                    </div>
                    <div fuiFieldRoot class="w-48">
                        <label fuiFieldLabel id="pickup-label">Pickup (9–17)</label>
                        <div fuiFieldRow>
                            <div fuiTimeFieldRoot [min]="opens" [max]="closes" [defaultValue]="pickup">
                                <div fuiTimeFieldInput aria-labelledby="pickup-label"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class TimeFieldExample {
    protected readonly lap: PlainTime = {
        hour: 0,
        minute: 4,
        second: 12,
        millisecond: 0,
    };
    protected readonly opens: PlainTime = {
        hour: 9,
        minute: 0,
        second: 0,
        millisecond: 0,
    };
    protected readonly closes: PlainTime = {
        hour: 17,
        minute: 0,
        second: 0,
        millisecond: 0,
    };
    protected readonly pickup: PlainTime = {
        hour: 19,
        minute: 15,
        second: 0,
        millisecond: 0,
    };
    protected readonly time = signal<PlainTime | null>({
        hour: 9,
        minute: 30,
        second: 0,
        millisecond: 0,
    });
    protected pad(value: number): string {
        return String(value).padStart(2, "0");
    }
}
