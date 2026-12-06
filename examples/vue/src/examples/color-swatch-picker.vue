<script setup lang="ts">
import { ref } from "vue";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { ColorSwatchPicker } from "#/components/ui/color-swatch-picker";
import { Field } from "#/components/ui/field";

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

const ROWS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#78716c", "#0f172a"];

// A project's label colour in the default look: one option per colour, each
// a named ColorSwatch. Tab into the list, move with the arrows (they wrap
// along a row), choose with Space or Enter; a focus move never chooses.
// The chosen swatch is `checked`: the ring frame around it. The list is
// named by its label (`aria-labelledby`) and `name` submits the hex. Then
// `Template.Simple` wrapping into rows (the up and down arrows move between
// them), a disabled picker and one row of surface-ring palettes.
const label = ref("Ocean");

/** An rgb colour as `#rrggbb` (the picker reports the chosen swatch's). */
function toHex(value: { red: number; green: number; blue: number }) {
    return `#${[value.red, value.green, value.blue].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function choose(value: Color | null) {
    label.value =
        LABELS.find((entry) => value !== null && "red" in value && entry.value === toHex(value))?.label ?? "Custom";
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="max-w-xs">
            <Field.Label id="label-color">Label color</Field.Label>
            <ColorSwatchPicker.Root
                aria-labelledby="label-color"
                default-value="#2563eb"
                name="label"
                @value-change="choose"
            >
                <ColorSwatchPicker.Item v-for="entry in LABELS" :key="entry.value" :value="entry.value">
                    <ColorSwatch :color="entry.value" :aria-label="entry.label" />
                </ColorSwatchPicker.Item>
            </ColorSwatchPicker.Root>
            <Field.Description>The label is {{ label }}.</Field.Description>
        </Field.Root>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">rows, Template.Simple</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <ColorSwatchPicker.Template.Simple aria-label="Accent" class="w-48" :colors="ROWS" />
                </div>
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <ColorSwatchPicker.Template.Simple
                        aria-label="Accent, disabled"
                        default-value="#2563eb"
                        disabled
                        :colors="LABELS.slice(0, 4)"
                    />
                </div>
            </div>
        </div>

        <!-- the same picker, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <ColorSwatchPicker.Template.Simple
                    v-for="palette in SURFACE_RING"
                    :key="palette"
                    :aria-label="`Accent, ${palette}`"
                    :class="`palette-${palette}`"
                    default-value="#2563eb"
                    :colors="LABELS.slice(0, 3)"
                />
            </div>
        </div>
    </div>
</template>
