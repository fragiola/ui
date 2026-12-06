<script setup lang="ts">
import { ref } from "vue";
import { ColorField } from "#/components/ui/color-field";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { Field } from "#/components/ui/field";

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
const brand = ref<Color | string | null>("#2563eb");
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="max-w-xs">
            <Field.Label id="brand-label">Brand color</Field.Label>
            <Field.Row>
                <Field.Inset>
                    <ColorSwatch :color="brand ?? undefined" aria-hidden="true" class="size-5 rounded-sm" />
                </Field.Inset>
                <ColorField.Root v-model:value="brand" name="brand">
                    <ColorField.Input aria-labelledby="brand-label" placeholder="#000000" />
                </ColorField.Root>
            </Field.Row>
            <Field.Description>Hex, rgb() or hsl(); the buttons and links use it.</Field.Description>
        </Field.Root>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">channel: hue</span>
                <Field.Row class="w-40">
                    <ColorField.Root channel="hue" default-value="hsl(210, 80%, 50%)">
                        <ColorField.Input aria-label="Hue" />
                    </ColorField.Root>
                </Field.Row>
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <Field.Row class="w-40 opacity-50">
                    <ColorField.Root default-value="#16a34a" disabled>
                        <ColorField.Input aria-label="Color, disabled" />
                    </ColorField.Root>
                </Field.Row>
            </div>
        </div>

        <!-- the same field, only its palette-* class changed -->
        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">palettes</span>
            <div class="flex flex-wrap gap-3">
                <Field.Row v-for="palette in SURFACE_RING" :key="palette" :class="`palette-${palette} w-32`">
                    <ColorField.Root default-value="#2563eb">
                        <ColorField.Input :aria-label="`Color, ${palette}`" />
                    </ColorField.Root>
                </Field.Row>
            </div>
        </div>
    </div>
</template>
