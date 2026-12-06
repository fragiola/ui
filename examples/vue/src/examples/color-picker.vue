<script setup lang="ts">
import { ref } from "vue";
import { ColorField } from "#/components/ui/color-field";
import { ColorPicker } from "#/components/ui/color-picker";
import { ColorSlider } from "#/components/ui/color-slider";
import { ColorSwatch } from "#/components/ui/color-swatch";
import { ColorWheel } from "#/components/ui/color-wheel";
import { Field } from "#/components/ui/field";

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

// A theme colour in the default look: `ColorPicker.Template.Simple`, an
// area, a hue and an alpha slider, the colour's swatch and hex field, and a
// row of swatches. Every control binds to the picker (none has a value of
// its own), so dragging the area, typing a hex or choosing a swatch moves
// all of them. Then the picker composed from its parts: a wheel and a
// lightness slider, the format select switching the channel fields, and the
// eyedropper (only where the browser has one); and a disabled picker.
const format = ref<Format>("hex");
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <ColorPicker.Template.Simple default-value="#2563eb" name="theme" :swatches="SWATCHES" class="max-w-64" />

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">parts: a wheel, the format and the eyedropper</span>
                <ColorPicker.Root v-model:format="format" default-value="hsl(160, 70%, 45%)" class="w-72">
                    <div class="flex items-center gap-4">
                        <ColorWheel.Template.Simple :outer-radius="56" :inner-radius="42" />
                        <ColorSwatch aria-label="Chosen color" class="h-16 grow" />
                    </div>
                    <ColorSlider.Template.Simple channel="lightness" color-space="hsl" />
                    <div class="flex items-center gap-2">
                        <ColorPicker.FormatSelect aria-label="Format">
                            <option value="hex">Hex</option>
                            <option value="rgb">RGB</option>
                            <option value="hsl">HSL</option>
                            <option value="hsb">HSB</option>
                        </ColorPicker.FormatSelect>
                        <Field.Row v-if="format === 'hex'">
                            <ColorField.Root>
                                <ColorField.Input aria-label="Hex" />
                            </ColorField.Root>
                        </Field.Row>
                        <template v-else>
                            <Field.Row v-for="[channel, name] in CHANNELS[format]" :key="channel">
                                <ColorField.Root :channel="channel">
                                    <ColorField.Input :aria-label="name" />
                                </ColorField.Root>
                            </Field.Row>
                        </template>
                        <ColorPicker.EyeDropperTrigger aria-label="Pick a color from the screen" />
                    </div>
                </ColorPicker.Root>
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <ColorPicker.Template.Simple default-value="#e11d48" disabled class="w-56" />
            </div>
        </div>
    </div>
</template>
