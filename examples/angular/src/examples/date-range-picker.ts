import { Component, signal } from "@angular/core";
import { CALENDAR_PRESET } from "#/components/ui/calendar-preset";
import { DATE_RANGE_PICKER } from "#/components/ui/date-range-picker";
import { FIELD } from "#/components/ui/field";
import { RANGE_CALENDAR } from "#/components/ui/range-calendar";

type PlainDate = { year: number; month: number; day: number };
type DateRange = { start: PlainDate; end: PlainDate };

function fromDate(date: Date): PlainDate {
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
    };
}

function addDays(date: PlainDate, days: number): PlainDate {
    return fromDate(new Date(date.year, date.month - 1, date.day + days));
}

const SHORT = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

function format(date: PlainDate): string {
    return SHORT.format(new Date(date.year, date.month - 1, date.day));
}

const PRESETS: { label: string; value: (today: PlainDate) => DateRange }[] = [
    { label: "Last 7 days", value: (t) => ({ start: addDays(t, -6), end: t }) },
    {
        label: "Last 30 days",
        value: (t) => ({ start: addDays(t, -29), end: t }),
    },
    {
        label: "Last 90 days",
        value: (t) => ({ start: addDays(t, -89), end: t }),
    },
];

// A report's range, Untitled UI's layout: the presets beside a two-month
// range calendar in the popup. The second date (or a preset) sets the range,
// closes the popup and returns the focus to the trigger, which shows the
// range.
@Component({
    selector: "example-date-range-picker",
    imports: [CALENDAR_PRESET, DATE_RANGE_PICKER, FIELD, RANGE_CALENDAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="period-label">Period</label>
                <ng-container fuiDateRangePickerRoot [(value)]="range" name="period">
                    <button
                        fuiDateRangePickerTrigger
                        id="period-trigger"
                        aria-labelledby="period-label period-trigger"
                    >
                        @if (range(); as period) {
                            {{ format(period.start) + " – " + format(period.end) }}
                        } @else {
                            <span class="text-palette-accent/85">Pick a period</span>
                        }
                    </button>
                    <ng-template fuiDateRangePickerContent aria-label="Choose period">
                        <div fuiRangeCalendarRoot [visibleMonths]="2" class="flex-row items-start gap-6">
                            <div fuiCalendarPresetList aria-label="Presets">
                                @for (preset of presets; track preset.label) {
                                    <button fuiCalendarPresetItem [value]="preset.value">{{ preset.label }}</button>
                                }
                            </div>
                            <div fuiRangeCalendarMonths>
                                @for (offset of offsets; track offset) {
                                    <div fuiRangeCalendarMonth>
                                        <div fuiRangeCalendarHeader>
                                            @if (offset === 0) {
                                                <button fuiRangeCalendarPrevButton></button>
                                            }
                                            <h2 fuiRangeCalendarHeading [offset]="offset"></h2>
                                            @if (offset === 1) {
                                                <button fuiRangeCalendarNextButton></button>
                                            }
                                        </div>
                                        <table fuiRangeCalendarGrid [offset]="offset"></table>
                                    </div>
                                }
                            </div>
                        </div>
                    </ng-template>
                </ng-container>
            </div>
        </div>
    `,
})
export default class DateRangePickerExample {
    protected readonly presets = PRESETS;
    protected readonly offsets = [0, 1];
    protected readonly format = format;
    protected readonly range = signal<DateRange | null>(
        (() => {
            const today = fromDate(new Date());
            return { start: addDays(today, -6), end: today };
        })(),
    );
}
