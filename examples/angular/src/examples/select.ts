import { Component } from "@angular/core";
import { FIELD } from "#/components/ui/field";
import { SELECT } from "#/components/ui/select";

// The surface-tier palettes: each is the neutral surface with one chromatic
// ring, so a select wearing one reads neutral and shows its colour only on
// focus. Literal here because examples are published source (the code panel
// shows this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const TIMEZONES = [
    { value: "pst", label: "Pacific (PST)" },
    { value: "est", label: "Eastern (EST)" },
    { value: "brt", label: "Brasília (BRT)" },
    { value: "gmt", label: "Greenwich (GMT)" },
    { value: "cet", label: "Central (CET)" },
    { value: "eet", label: "Eastern (EET)" },
];

const DATE_FORMATS = [
    { value: "dmy", label: "DD/MM/YYYY" },
    { value: "mdy", label: "MM/DD/YYYY" },
    { value: "ymd", label: "YYYY-MM-DD" },
];

// Regional settings in the default look: a select with grouped items, a
// label per group and a separator, and a plain one. The trigger is the same
// box as a field; the popup reads the roles of the palette it was opened
// from, through the portal. `items` lists each value with its label, so the
// trigger shows the label of the chosen item. Then the disabled and invalid
// states, and last the same select in each surface-ring palette (focus one
// to see its ring).
@Component({
    selector: "example-select",
    imports: [FIELD, SELECT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-start gap-4">
                <div fuiFieldRoot class="w-60">
                    <label fuiFieldLabel>Timezone</label>
                    <ng-container fuiSelectRoot [items]="timezones" defaultValue="pst">
                        <button fuiSelectTrigger>
                            <span fuiSelectValue placeholder="Select a timezone"></span>
                        </button>
                        <ng-template fuiSelectContent>
                            <div fuiSelectGroup>
                                <div fuiSelectLabel>Americas</div>
                                <div fuiSelectItem value="pst">Pacific (PST)</div>
                                <div fuiSelectItem value="est">Eastern (EST)</div>
                                <div fuiSelectItem value="brt">Brasília (BRT)</div>
                            </div>
                            <div fuiSelectSeparator></div>
                            <div fuiSelectGroup>
                                <div fuiSelectLabel>Europe</div>
                                <div fuiSelectItem value="gmt">Greenwich (GMT)</div>
                                <div fuiSelectItem value="cet">Central (CET)</div>
                                <div fuiSelectItem value="eet">Eastern (EET)</div>
                            </div>
                        </ng-template>
                    </ng-container>
                </div>

                <div fuiFieldRoot class="w-44">
                    <label fuiFieldLabel>Date format</label>
                    <ng-container fuiSelectRoot [items]="dateFormats" defaultValue="dmy">
                        <button fuiSelectTrigger>
                            <span fuiSelectValue></span>
                        </button>
                        <ng-template fuiSelectContent>
                            <div fuiSelectItem value="dmy">DD/MM/YYYY</div>
                            <div fuiSelectItem value="mdy">MM/DD/YYYY</div>
                            <div fuiSelectItem value="ymd">YYYY-MM-DD</div>
                        </ng-template>
                    </ng-container>
                </div>
            </div>

            <!-- Row: a captioned row. The caption is a <span>, not a heading. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-4">
                    <div fuiFieldRoot [disabled]="true" class="w-44">
                        <label fuiFieldLabel>Currency</label>
                        <ng-container fuiSelectRoot>
                            <button fuiSelectTrigger>
                                <span fuiSelectValue placeholder="USD"></span>
                            </button>
                        </ng-container>
                    </div>

                    <div fuiFieldRoot [invalid]="true" class="w-44">
                        <label fuiFieldLabel>Country</label>
                        <ng-container fuiSelectRoot>
                            <button fuiSelectTrigger>
                                <span fuiSelectValue placeholder="Select a country"></span>
                            </button>
                        </ng-container>
                        <span *fuiFieldError="true">Select a country.</span>
                    </div>
                </div>
            </div>

            <!-- the same select, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-start gap-4">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiFieldRoot [class]="'palette-' + palette + ' w-40'">
                            <ng-container fuiSelectRoot>
                                <button fuiSelectTrigger [attr.aria-label]="'Frequency, ' + palette">
                                    <span fuiSelectValue [placeholder]="palette"></span>
                                </button>
                                <ng-template fuiSelectContent>
                                    <div fuiSelectItem value="daily">Daily</div>
                                    <div fuiSelectItem value="weekly">Weekly</div>
                                    <div fuiSelectItem value="monthly">Monthly</div>
                                </ng-template>
                            </ng-container>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class SelectExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly timezones = TIMEZONES;
    protected readonly dateFormats = DATE_FORMATS;
}
