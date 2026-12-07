import { Component, signal } from "@angular/core";
import { COLOR_FIELD } from "#/components/ui/color-field";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { COLOR_WHEEL } from "#/components/ui/color-wheel";
import { FIELD } from "#/components/ui/field";

// A theme's hue in the default look: `fuiColorWheelTemplateSimple`, a ring
// of every hue. Press or drag on the ring, or use the arrows (they wrap past
// 360°). The swatch and the hue field (a ColorField with `channel="hue"`, a
// spinbutton) share the wheel's value. Then a smaller, thinner ring and a
// disabled wheel.
@Component({
    selector: "example-color-wheel",
    imports: [COLOR_FIELD, COLOR_WHEEL, ColorSwatch, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center gap-6">
                <div fuiColorWheelTemplateSimple aria-label="Theme hue" [(value)]="value"></div>
                <div class="flex w-40 flex-col gap-3">
                    <div fuiColorSwatch [color]="value()" aria-label="Theme color" class="h-16 w-full"></div>
                    <div fuiFieldRow>
                        <div fuiColorFieldRoot channel="hue" [value]="value()" (valueChange)="$event && value.set($event)">
                            <input fuiColorFieldInput aria-label="Theme hue, degrees" />
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">outerRadius 64, innerRadius 52</span>
                    <div
                        fuiColorWheelTemplateSimple
                        aria-label="Hue, small"
                        defaultValue="hsl(30, 90%, 55%)"
                        [outerRadius]="64"
                        [innerRadius]="52"
                    ></div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div
                        fuiColorWheelTemplateSimple
                        aria-label="Hue, disabled"
                        defaultValue="hsl(280, 60%, 55%)"
                        [outerRadius]="64"
                        [innerRadius]="52"
                        disabled
                    ></div>
                </div>
            </div>
        </div>
    `,
})
export default class ColorWheelExample {
    protected readonly value = signal<Color | string>("hsl(160, 70%, 45%)");
}
