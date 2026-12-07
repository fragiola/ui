import { Component, signal } from "@angular/core";
import { COLOR_AREA } from "#/components/ui/color-area";
import { COLOR_FIELD } from "#/components/ui/color-field";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { FIELD } from "#/components/ui/field";

// A highlight colour in the default look: `fuiColorAreaTemplateSimple`, the
// saturation (across) and brightness (up) of one hue. Drag the thumb or use
// the arrows: both axes move from either of its sliders, and the focus
// follows the axis a key moved. The swatch and the hex field share the
// area's value. The area's ground is the colour being picked, never a
// palette. Then the area composed from its parts over red and green, and a
// disabled area.
@Component({
    selector: "example-color-area",
    imports: [COLOR_AREA, COLOR_FIELD, ColorSwatch, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-xs flex-col gap-3">
                <div fuiColorAreaTemplateSimple aria-label="Highlight color" [(value)]="value"></div>
                <div class="flex items-center gap-3">
                    <div fuiColorSwatch [color]="value()" aria-label="Highlight color"></div>
                    <div fuiFieldRow>
                        <div fuiColorFieldRoot [value]="value()" (valueChange)="$event && value.set($event)">
                            <input fuiColorFieldInput aria-label="Highlight color, hex" />
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">red and green, from the parts</span>
                    <div
                        fuiColorAreaRoot
                        aria-label="Red and green"
                        defaultValue="rgb(120, 60, 200)"
                        xChannel="red"
                        yChannel="green"
                        class="size-40"
                    >
                        <div fuiColorAreaThumb>
                            <input fuiColorAreaInput axis="x" aria-label="Red" />
                            <input fuiColorAreaInput axis="y" aria-label="Green" />
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div
                        fuiColorAreaTemplateSimple
                        aria-label="Color, disabled"
                        defaultValue="hsb(340, 60%, 70%)"
                        disabled
                        class="size-40"
                    ></div>
                </div>
            </div>
        </div>
    `,
})
export default class ColorAreaExample {
    protected readonly value = signal<Color | string>("hsb(200, 70%, 85%)");
}
