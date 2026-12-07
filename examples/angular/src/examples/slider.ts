import { Component } from "@angular/core";
import { SLIDER } from "#/components/ui/slider";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button).
const CHROMATIC = [
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
    "danger",
] as const;

// A search filter in the default look: a range slider (two thumbs) and a
// stepped one. The fill and the thumb's stroke are the palette's ring, the
// "on" colour, so with no palette class they are the floor's dark neutral.
// Then the disabled state and the vertical orientation, and last the same
// slider in each chromatic palette: the colour is the palette class on the
// slider's root, there is no colour variant.
@Component({
    selector: "example-slider",
    imports: [SLIDER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm flex-col gap-6">
                <div fuiSliderRoot [defaultValue]="[120, 480]" [min]="0" [max]="600">
                    <div class="flex items-center justify-between">
                        <label fuiSliderLabel>Price</label>
                        <output fuiSliderValue></output>
                    </div>
                    <div fuiSliderControl>
                        <div fuiSliderTrack>
                            <div fuiSliderIndicator></div>
                            <div fuiSliderThumb [index]="0" aria-label="Minimum price"></div>
                            <div fuiSliderThumb [index]="1" aria-label="Maximum price"></div>
                        </div>
                    </div>
                </div>

                <div fuiSliderRoot [defaultValue]="4" [min]="1" [max]="5" [step]="1">
                    <div class="flex items-center justify-between">
                        <label fuiSliderLabel>Minimum rating</label>
                        <output fuiSliderValue></output>
                    </div>
                    <div fuiSliderControl>
                        <div fuiSliderTrack>
                            <div fuiSliderIndicator></div>
                            <div fuiSliderThumb></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div fuiSliderRoot [defaultValue]="40" disabled aria-label="Volume" class="w-40">
                        <div fuiSliderControl>
                            <div fuiSliderTrack>
                                <div fuiSliderIndicator></div>
                                <div fuiSliderThumb></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                    <div fuiSliderRoot [defaultValue]="50" orientation="vertical" aria-label="Level" class="h-24">
                        <div fuiSliderControl>
                            <div fuiSliderTrack>
                                <div fuiSliderIndicator></div>
                                <div fuiSliderThumb></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- the same slider, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-4">
                    @for (palette of chromatic; track palette) {
                        <div fuiSliderRoot [defaultValue]="60" [attr.aria-label]="palette" [class]="'palette-' + palette + ' w-20'">
                            <div fuiSliderControl>
                                <div fuiSliderTrack>
                                    <div fuiSliderIndicator></div>
                                    <div fuiSliderThumb></div>
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class SliderExample {
    protected readonly chromatic = CHROMATIC;
}
