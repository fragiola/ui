import { Component, signal } from "@angular/core";
import { DATE_FIELD } from "#/components/ui/date-field";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring takes colour. Literal here because examples are
// published source (the code panel shows this file verbatim, with a copy
// button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

type PlainDate = { year: number; month: number; day: number };

const LONG = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

// A birth date in the default look: the field's row is the box, the segments
// are only its middle. Type the digits (focus moves on when no further digit
// fits), or step a segment with the arrows; the focused segment is
// `highlighted` and the empty ones are secondary text. Each field is named
// by its label's id. Then the states a reader needs (a value outside
// `min`/`max`, invalid by inheritance; a date and time; disabled), and last
// the same field in each surface-ring palette.
@Component({
    selector: "example-date-field",
    imports: [DATE_FIELD, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="birth-date-label">Birth date</label>
                <div fuiFieldRow>
                    <div fuiDateFieldRoot [(value)]="date" name="birth-date">
                        <div fuiDateFieldInput aria-labelledby="birth-date-label"></div>
                    </div>
                </div>
                <p fuiFieldDescription>
                    {{ date() ? format(date()!) : "Month, day and year." }}
                </p>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
                    <div fuiFieldRoot class="w-56">
                        <label fuiFieldLabel id="renewal-label">Renewal</label>
                        <div fuiFieldRow>
                            <div fuiDateFieldRoot [defaultValue]="renewal" [min]="renewalMin">
                                <div fuiDateFieldInput aria-labelledby="renewal-label"></div>
                            </div>
                        </div>
                    </div>
                    <div fuiFieldRoot class="w-64">
                        <label fuiFieldLabel id="meeting-label">Meeting</label>
                        <div fuiFieldRow>
                            <div fuiDateFieldRoot granularity="minute" [defaultValue]="meeting">
                                <div fuiDateFieldInput aria-labelledby="meeting-label"></div>
                            </div>
                        </div>
                    </div>
                    <div fuiFieldRoot class="w-56" disabled>
                        <label fuiFieldLabel id="signed-label">Signed</label>
                        <div fuiFieldRow>
                            <div fuiDateFieldRoot [defaultValue]="signed" disabled>
                                <div fuiDateFieldInput aria-labelledby="signed-label"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- the same field, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiFieldRow [class]="'w-40 palette-' + palette">
                            <div fuiDateFieldRoot>
                                <div fuiDateFieldInput [attr.aria-label]="'Date, ' + palette"></div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class DateFieldExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly renewal: PlainDate = { year: 2019, month: 3, day: 14 };
    protected readonly renewalMin: PlainDate = { year: 2025, month: 1, day: 1 };
    protected readonly meeting = {
        year: 2026,
        month: 12,
        day: 3,
        hour: 14,
        minute: 30,
        second: 0,
    };
    protected readonly signed: PlainDate = { year: 2026, month: 1, day: 9 };
    protected readonly date = signal<PlainDate | null>(null);
    protected format(date: PlainDate): string {
        return LONG.format(new Date(date.year, date.month - 1, date.day));
    }
}
