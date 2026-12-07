import { Component, computed, signal } from "@angular/core";
import { COLOR_FIELD } from "#/components/ui/color-field";
import { COLOR_PICKER } from "#/components/ui/color-picker";
import { COLOR_SLIDER } from "#/components/ui/color-slider";
import { ColorSwatch } from "#/components/ui/color-swatch";
import { COLOR_WHEEL } from "#/components/ui/color-wheel";
import { FIELD } from "#/components/ui/field";

type Format = "hex" | "rgb" | "hsl" | "hsb";

// The channels each format shows, with their names.
const CHANNELS = {
    rgb: [
        ["red", "Red"],
        ["green", "Green"],
        ["blue", "Blue"],
    ],
    hsl: [
        ["hue", "Hue"],
        ["saturation", "Saturation"],
        ["lightness", "Lightness"],
    ],
    hsb: [
        ["hue", "Hue"],
        ["saturation", "Saturation"],
        ["brightness", "Brightness"],
    ],
} as const;

const SWATCHES = [
    { value: "#0f172a", label: "Ink" },
    { value: "#2563eb", label: "Ocean" },
    { value: "#16a34a", label: "Forest" },
    { value: "#f59e0b", label: "Amber" },
    { value: "#e11d48", label: "Rose" },
] as const;

// A theme colour in the default look: `fuiColorPickerTemplateSimple`, an
// area, a hue and an alpha slider, the colour's swatch and hex field, and a
// row of swatches. Every control binds to the picker (none has a value of
// its own), so dragging the area, typing a hex or choosing a swatch moves
// all of them. Then the picker composed from its parts: a wheel and a
// lightness slider, the format select switching the channel fields, and the
// eyedropper (only where the browser has one); and a disabled picker.
@Component({
    selector: "example-color-picker",
    imports: [
        COLOR_FIELD,
        COLOR_PICKER,
        COLOR_SLIDER,
        COLOR_WHEEL,
        ColorSwatch,
        FIELD,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiColorPickerTemplateSimple defaultValue="#2563eb" name="theme" [swatches]="swatches" class="max-w-64"></div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">parts: a wheel, the format and the eyedropper</span>
                    <div fuiColorPickerRoot defaultValue="hsl(160, 70%, 45%)" [(format)]="format" class="w-72">
                        <div class="flex items-center gap-4">
                            <div fuiColorWheelTemplateSimple [outerRadius]="56" [innerRadius]="42"></div>
                            <div fuiColorSwatch aria-label="Chosen color" class="h-16 grow"></div>
                        </div>
                        <div fuiColorSliderTemplateSimple channel="lightness" colorSpace="hsl"></div>
                        <div class="flex items-center gap-2">
                            <select fuiColorPickerFormatSelect aria-label="Format">
                                <option value="hex">Hex</option>
                                <option value="rgb">RGB</option>
                                <option value="hsl">HSL</option>
                                <option value="hsb">HSB</option>
                            </select>
                            @if (fields(); as channels) {
                                @for (entry of channels; track entry[0]) {
                                    <div fuiFieldRow>
                                        <div fuiColorFieldRoot [channel]="entry[0]">
                                            <input fuiColorFieldInput [attr.aria-label]="entry[1]" />
                                        </div>
                                    </div>
                                }
                            } @else {
                                <div fuiFieldRow>
                                    <div fuiColorFieldRoot>
                                        <input fuiColorFieldInput aria-label="Hex" />
                                    </div>
                                </div>
                            }
                            <span fuiColorPickerEyeDropperTrigger aria-label="Pick a color from the screen"></span>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div fuiColorPickerTemplateSimple defaultValue="#e11d48" disabled class="w-56"></div>
                </div>
            </div>
        </div>
    `,
})
export default class ColorPickerExample {
    protected readonly swatches = SWATCHES;
    protected readonly format = signal<Format>("hex");
    /** The channel fields of the format (none for `hex`: one hex field). */
    protected readonly fields = computed(() => {
        const format = this.format();
        return format === "hex" ? null : CHANNELS[format];
    });
}
