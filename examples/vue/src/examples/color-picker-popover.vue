<script setup lang="ts">
import { ColorArea } from "#/components/ui/color-area";
import { ColorField } from "#/components/ui/color-field";
import { ColorPicker } from "#/components/ui/color-picker";
import { ColorPickerPopover } from "#/components/ui/color-picker-popover";
import { ColorSlider } from "#/components/ui/color-slider";
import { Field } from "#/components/ui/field";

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
// (`aria-labelledby`). Then `ColorPickerPopover.Template.Simple`, a
// disabled one and one row of surface-ring palettes.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="max-w-xs">
            <Field.Label id="brand-color-label">Brand color</Field.Label>
            <ColorPicker.Root default-value="#7c3aed" name="brand">
                <div class="flex gap-2">
                    <ColorPickerPopover.Root>
                        <ColorPickerPopover.Trigger
                            id="brand-color-trigger"
                            aria-labelledby="brand-color-label brand-color-trigger"
                        />
                        <ColorPickerPopover.Content aria-label="Choose brand color">
                            <ColorArea.Template.Simple />
                            <ColorSlider.Root channel="hue" color-space="hsb">
                                <ColorSlider.Track>
                                    <ColorSlider.Thumb aria-label="Hue" />
                                </ColorSlider.Track>
                            </ColorSlider.Root>
                        </ColorPickerPopover.Content>
                    </ColorPickerPopover.Root>
                    <Field.Row>
                        <ColorField.Root>
                            <ColorField.Input aria-labelledby="brand-color-label" />
                        </ColorField.Root>
                    </Field.Row>
                </div>
            </ColorPicker.Root>
            <Field.Description>Used for the buttons and the links.</Field.Description>
        </Field.Root>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">Template.Simple, with swatches</span>
                <ColorPickerPopover.Template.Simple
                    aria-label="Accent color"
                    default-value="#16a34a"
                    :swatches="['#0f172a', '#2563eb', '#16a34a', '#f59e0b', '#e11d48']"
                />
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <ColorPickerPopover.Template.Simple aria-label="Accent color, disabled" default-value="#f59e0b" disabled />
            </div>
        </div>

        <!-- the same picker, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap gap-3">
                <div v-for="palette in SURFACE_RING" :key="palette" :class="`palette-${palette}`">
                    <ColorPickerPopover.Template.Simple :aria-label="`Color, ${palette}`" default-value="#2563eb" />
                </div>
            </div>
        </div>
    </div>
</template>
