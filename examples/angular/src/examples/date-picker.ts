import { Component, signal } from "@angular/core";
import { CALENDAR } from "#/components/ui/calendar";
import { CALENDAR_VIEW } from "#/components/ui/calendar-view";
import { DATE_PICKER } from "#/components/ui/date-picker";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the trigger's focus ring and the chosen date take colour. Literal here
// because examples are published source (the code panel shows this file
// verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

type PlainDate = { year: number; month: number; day: number };

function fromDate(date: Date): PlainDate {
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
    };
}

const TODAY = fromDate(new Date());

const LONG = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

// A due date in the default look: `fuiDatePickerTemplateSimple`, a field row
// that opens a calendar in the `popup.content` overlay. The calendar takes
// the focus on the value; a choice closes the popup and returns the focus to
// the trigger. The trigger is named by its label and its own value
// (`aria-labelledby`). Then the picker composed from its parts, with a
// CalendarView in the popup for a date far away, a disabled picker, and the
// same picker in each surface-ring palette.
@Component({
    selector: "example-date-picker",
    imports: [CALENDAR, CALENDAR_VIEW, DATE_PICKER, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="due-label">Due date</label>
                <div
                    fuiDatePickerTemplateSimple
                    id="due-trigger"
                    aria-labelledby="due-label due-trigger"
                    [(value)]="due"
                    [min]="today"
                    name="due"
                ></div>
                <p fuiFieldDescription>
                    {{ due() ? "Due " + format(due()!) + "." : "The task has no due date yet." }}
                </p>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">parts, with views</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <ng-container fuiDatePickerRoot [defaultValue]="birth">
                        <button fuiDatePickerTrigger aria-label="Birth date" class="w-56">June 14, 1990</button>
                        <ng-template fuiDatePickerContent aria-label="Choose birth date">
                            <div fuiCalendarRoot>
                                <div fuiCalendarViewTemplateSimple></div>
                            </div>
                        </ng-template>
                    </ng-container>
                    <div
                        fuiDatePickerTemplateSimple
                        aria-label="Start date, disabled"
                        class="w-56"
                        [defaultValue]="today"
                        disabled
                    ></div>
                </div>
            </div>

            <!-- the same picker, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div [class]="'palette-' + palette">
                            <div
                                fuiDatePickerTemplateSimple
                                [aria-label]="'Date, ' + palette"
                                class="w-44"
                                [defaultValue]="today"
                            ></div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class DatePickerExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly today = TODAY;
    protected readonly birth: PlainDate = { year: 1990, month: 6, day: 14 };
    protected readonly due = signal<PlainDate | null>(null);
    protected format(date: PlainDate): string {
        return LONG.format(new Date(date.year, date.month - 1, date.day));
    }
}
