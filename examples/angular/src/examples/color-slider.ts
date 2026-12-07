import { Component, signal } from "@angular/core";
import { COLOR_SLIDER } from "#/components/ui/color-slider";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";

// A badge colour in the default look: four `fuiColorSliderTemplateSimple`
// over one hsl value (hue, saturation, lightness) and its alpha. Each track
// is drawn in its channel's gradient, the colour being picked, never a
// palette; the alpha track shows the checkerboard through. Drag a thumb or
// use the arrows (Shift and Page Up / Page Down take bigger steps). Then a
// slider composed from its parts in rgb, a vertical one and a disabled one.
@Component({
    selector: "example-color-slider",
    imports: [COLOR_SLIDER, ColorSwatch],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm items-start gap-4">
                <div fuiColorSwatch [color]="value()" aria-label="Badge color" class="size-16"></div>
                <div class="flex grow flex-col gap-4">
                    @for (channel of channels; track channel) {
                        <div fuiColorSliderTemplateSimple [channel]="channel" colorSpace="hsl" [(value)]="value"></div>
                    }
                </div>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">red, from the parts</span>
                    <div fuiColorSliderRoot channel="red" defaultValue="rgb(200, 80, 40)" class="w-56">
                        <label fuiColorSliderLabel>Red</label>
                        <output fuiColorSliderOutput></output>
                        <div fuiColorSliderTrack>
                            <div fuiColorSliderThumb></div>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                    <div fuiColorSliderRoot channel="hue" defaultValue="hsl(200, 90%, 50%)" orientation="vertical" class="h-40">
                        <div fuiColorSliderTrack>
                            <div fuiColorSliderThumb aria-label="Hue, vertical"></div>
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div fuiColorSliderTemplateSimple channel="hue" defaultValue="hsl(20, 90%, 50%)" disabled class="w-56"></div>
                </div>
            </div>
        </div>
    `,
})
export default class ColorSliderExample {
    protected readonly channels = [
        "hue",
        "saturation",
        "lightness",
        "alpha",
    ] as const;
    protected readonly value = signal<Color | string>(
        "hsla(262, 80%, 60%, 0.9)",
    );
}
