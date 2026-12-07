import { Component } from "@angular/core";
import { METER } from "#/components/ui/meter";

// The chromatic palettes. Literal here because examples are published
// source (the code panel shows this file verbatim, with a copy button).
const PALETTES = ["blue", "purple", "green", "orange", "rose"] as const;

// A workspace's usage in the default look: storage against its quota (the
// value formatted as a percentage) and seats against the plan, each a
// labelled meter whose fill is `ring`. Then one row of palettes: the same
// meter, only its palette-* class changed.
@Component({
    selector: "example-meter",
    imports: [METER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm flex-col gap-5">
                <div fuiMeterRoot [value]="62">
                    <span fuiMeterLabel>Storage</span>
                    <span fuiMeterValue></span>
                    <div fuiMeterTrack>
                        <div fuiMeterIndicator></div>
                    </div>
                </div>
                <div fuiMeterRoot [value]="8" [max]="10" [format]="decimal">
                    <span fuiMeterLabel>Seats</span>
                    <span fuiMeterValue #seats="fuiMeterValue">{{ seats.formattedValue() }} of 10</span>
                    <div fuiMeterTrack>
                        <div fuiMeterIndicator></div>
                    </div>
                </div>
            </div>

            <!-- the same meter, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of palettes; track palette) {
                        <div
                            fuiMeterRoot
                            [value]="70"
                            [attr.aria-label]="'Usage, ' + palette"
                            [class]="'palette-' + palette + ' w-24'"
                        >
                            <div fuiMeterTrack>
                                <div fuiMeterIndicator></div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class MeterExample {
    protected readonly palettes = PALETTES;
    protected readonly decimal: Intl.NumberFormatOptions = { style: "decimal" };
}
