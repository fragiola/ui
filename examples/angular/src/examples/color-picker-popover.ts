import { Component } from "@angular/core";
import { COLOR_AREA } from "#/components/ui/color-area";
import { COLOR_FIELD } from "#/components/ui/color-field";
import { COLOR_PICKER } from "#/components/ui/color-picker";
import { COLOR_PICKER_POPOVER } from "#/components/ui/color-picker-popover";
import { COLOR_SLIDER } from "#/components/ui/color-slider";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the trigger's focus ring takes colour. Literal here because examples
// are published source (the code panel shows this file verbatim, with a
// copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A brand colour in a settings form, in the default look: a swatch trigger
// beside a hex field, both bound to one ColorPicker. The trigger opens the
// picker's controls in a popup; the focus moves into it, Escape or a press
// outside closes it and returns the focus to the trigger, and `name`
// submits the hex. The trigger and the field are named by the label
// (`aria-labelledby`). Then `fuiColorPickerPopoverTemplateSimple`, a
// disabled one and one row of surface-ring palettes.
@Component({
    selector: "example-color-picker-popover",
    imports: [
        COLOR_AREA,
        COLOR_FIELD,
        COLOR_PICKER,
        COLOR_PICKER_POPOVER,
        COLOR_SLIDER,
        FIELD,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="brand-color-label">Brand color</label>
                <div fuiColorPickerRoot defaultValue="#7c3aed" name="brand">
                    <div class="flex gap-2">
                        <ng-container fuiColorPickerPopoverRoot>
                            <button
                                fuiColorPickerPopoverTrigger
                                id="brand-color-trigger"
                                aria-labelledby="brand-color-label brand-color-trigger"
                            ></button>
                            <ng-template fuiColorPickerPopoverContent aria-label="Choose brand color">
                                <div fuiColorAreaTemplateSimple></div>
                                <div fuiColorSliderRoot channel="hue" colorSpace="hsb">
                                    <div fuiColorSliderTrack>
                                        <div fuiColorSliderThumb aria-label="Hue"></div>
                                    </div>
                                </div>
                            </ng-template>
                        </ng-container>
                        <div fuiFieldRow>
                            <div fuiColorFieldRoot>
                                <input fuiColorFieldInput aria-labelledby="brand-color-label" />
                            </div>
                        </div>
                    </div>
                </div>
                <p fuiFieldDescription>Used for the buttons and the links.</p>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">Template.Simple, with swatches</span>
                    <div
                        fuiColorPickerPopoverTemplateSimple
                        aria-label="Accent color"
                        defaultValue="#16a34a"
                        [swatches]="swatches"
                    ></div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div
                        fuiColorPickerPopoverTemplateSimple
                        aria-label="Accent color, disabled"
                        defaultValue="#f59e0b"
                        disabled
                    ></div>
                </div>
            </div>

            <!-- the same picker, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap gap-3">
                    @for (palette of surfaceRing; track palette) {
                        <div [class]="'palette-' + palette">
                            <div
                                fuiColorPickerPopoverTemplateSimple
                                [aria-label]="'Color, ' + palette"
                                defaultValue="#2563eb"
                            ></div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ColorPickerPopoverExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly swatches = [
        "#0f172a",
        "#2563eb",
        "#16a34a",
        "#f59e0b",
        "#e11d48",
    ];
}
