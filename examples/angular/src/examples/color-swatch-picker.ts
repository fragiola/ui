import { Component, signal } from "@angular/core";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { COLOR_SWATCH_PICKER } from "#/components/ui/color-swatch-picker";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the chosen swatch's frame and the focus ring take colour. Literal
// here because examples are published source (the code panel shows this
// file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const LABELS = [
    { value: "#64748b", label: "Slate" },
    { value: "#2563eb", label: "Ocean" },
    { value: "#7c3aed", label: "Violet" },
    { value: "#16a34a", label: "Forest" },
    { value: "#f59e0b", label: "Amber" },
    { value: "#ea580c", label: "Tangerine" },
    { value: "#e11d48", label: "Rose" },
] as const;

// A project's label colour in the default look: one option per colour, each
// a named ColorSwatch. Tab into the list, move with the arrows (they wrap
// along a row), choose with Space or Enter; a focus move never chooses.
// The chosen swatch is `checked`: the ring frame around it. The list is
// named by its label (`aria-labelledby`) and `name` submits the hex. Then
// `fuiColorSwatchPickerTemplateSimple` wrapping into rows (the up and down
// arrows move between them), a disabled picker and one row of surface-ring
// palettes.
@Component({
    selector: "example-color-swatch-picker",
    imports: [COLOR_SWATCH_PICKER, ColorSwatch, FIELD],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel id="label-color">Label color</label>
                <div
                    fuiColorSwatchPickerRoot
                    aria-labelledby="label-color"
                    defaultValue="#2563eb"
                    name="label"
                    (valueChange)="choose($event)"
                >
                    @for (entry of labels; track entry.value) {
                        <div fuiColorSwatchPickerItem [value]="entry.value">
                            <div fuiColorSwatch [color]="entry.value" [aria-label]="entry.label"></div>
                        </div>
                    }
                </div>
                <p fuiFieldDescription>The label is {{ label() }}.</p>
            </div>

            <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
                <!-- a captioned row: the caption is a <span>, not a heading -->
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">rows, Template.Simple</span>
                    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <div fuiColorSwatchPickerTemplateSimple aria-label="Accent" class="w-48" [colors]="accents"></div>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <div
                            fuiColorSwatchPickerTemplateSimple
                            aria-label="Accent, disabled"
                            defaultValue="#2563eb"
                            disabled
                            [colors]="labels.slice(0, 4)"
                        ></div>
                    </div>
                </div>
            </div>

            <!-- the same picker, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div
                            fuiColorSwatchPickerTemplateSimple
                            [attr.aria-label]="'Accent, ' + palette"
                            [class]="'palette-' + palette"
                            defaultValue="#2563eb"
                            [colors]="labels.slice(0, 3)"
                        ></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ColorSwatchPickerExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly labels = LABELS;
    protected readonly accents = [
        "#ef4444",
        "#f97316",
        "#eab308",
        "#22c55e",
        "#06b6d4",
        "#3b82f6",
        "#8b5cf6",
        "#ec4899",
        "#78716c",
        "#0f172a",
    ];
    protected readonly label = signal("Ocean");

    protected choose(value: Color | null): void {
        this.label.set(
            LABELS.find(
                (entry) =>
                    value !== null &&
                    "red" in value &&
                    entry.value === toHex(value),
            )?.label ?? "Custom",
        );
    }
}

/** An rgb colour as `#rrggbb` (the picker reports the chosen swatch's). */
function toHex(value: { red: number; green: number; blue: number }) {
    return `#${[value.red, value.green, value.blue]
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")}`;
}
