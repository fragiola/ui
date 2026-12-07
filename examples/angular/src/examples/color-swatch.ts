import { Component } from "@angular/core";
import { ColorSwatch } from "#/components/ui/color-swatch";

// The colours of a design's palette, named: a swatch is an image to
// assistive technologies, so each one gets its colour's name
// (`aria-label`); without one its name is the colour's CSS text. A
// translucent colour shows the checkerboard through it. Then the sizes, set
// with a class.
const PALETTE = [
    { color: "#0f172a", name: "Ink" },
    { color: "#2563eb", name: "Ocean" },
    { color: "#16a34a", name: "Forest" },
    { color: "#f59e0b", name: "Amber" },
    { color: "#e11d48", name: "Rose" },
    { color: "#ffffff", name: "Paper" },
] as const;

@Component({
    selector: "example-color-swatch",
    imports: [ColorSwatch],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <ul class="flex flex-wrap gap-4">
                @for (entry of palette; track entry.name) {
                    <li class="flex flex-col items-center gap-1.5">
                        <div fuiColorSwatch [color]="entry.color" [aria-label]="entry.name" class="size-12"></div>
                        <span class="text-xs text-palette-accent/85">{{ entry.name }}</span>
                    </li>
                }
            </ul>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">transparency</span>
                    <div class="flex flex-wrap items-center gap-3">
                        <div fuiColorSwatch color="rgba(37, 99, 235, 0.5)"></div>
                        <div fuiColorSwatch color="rgba(225, 29, 72, 0.2)"></div>
                        <div fuiColorSwatch color="#00000000" aria-label="Transparent"></div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">sizes</span>
                    <div class="flex flex-wrap items-center gap-3">
                        <div fuiColorSwatch color="#2563eb" class="size-5 rounded-sm"></div>
                        <div fuiColorSwatch color="#2563eb"></div>
                        <div fuiColorSwatch color="#2563eb" class="size-12 rounded-lg"></div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class ColorSwatchExample {
    protected readonly palette = PALETTE;
}
