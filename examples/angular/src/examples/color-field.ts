import { Component, signal } from "@angular/core";
import { COLOR_FIELD } from "#/components/ui/color-field";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the field's focus ring takes colour. Literal here because examples
// are published source (the code panel shows this file verbatim, with a
// copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A brand colour in the default look: a hex ColorField in the field's row,
// a swatch of the value in the row's inset. Type `f60`, `#ff6600` or
// `rgb(255, 102, 0)` and press Enter or leave the field; a text that is no
// colour goes back to the value, and the arrows step it. The field is
// named by its label (`aria-labelledby`). Then the channel mode (a hue
// spinbutton), a disabled field and one row of surface-ring palettes.
@Component({
    selector: "example-color-field",
    imports: [COLOR_FIELD, ColorSwatch, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="brand-label">Brand color</label>
                <div fuiFieldRow>
                    <span fuiFieldInset>
                        <div fuiColorSwatch [color]="brand() ?? undefined" aria-hidden="true" class="size-5 rounded-sm"></div>
                    </span>
                    <div fuiColorFieldRoot [(value)]="brand" name="brand">
                        <input fuiColorFieldInput aria-labelledby="brand-label" placeholder="#000000" />
                    </div>
                </div>
                <p fuiFieldDescription>Hex, rgb() or hsl(); the buttons and links use it.</p>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">channel: hue</span>
                    <div fuiFieldRow class="w-40">
                        <div fuiColorFieldRoot channel="hue" defaultValue="hsl(210, 80%, 50%)">
                            <input fuiColorFieldInput aria-label="Hue" />
                        </div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div fuiFieldRow class="w-40 opacity-50">
                        <div fuiColorFieldRoot defaultValue="#16a34a" disabled>
                            <input fuiColorFieldInput aria-label="Color, disabled" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- the same field, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap gap-3">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiFieldRow [class]="'palette-' + palette + ' w-32'">
                            <div fuiColorFieldRoot defaultValue="#2563eb">
                                <input fuiColorFieldInput [attr.aria-label]="'Color, ' + palette" />
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ColorFieldExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly brand = signal<Color | string | null>("#2563eb");
}
