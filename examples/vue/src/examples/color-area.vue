<script setup lang="ts">
import { ref } from "vue";
import { ColorArea } from "#/components/ui/color-area";
import { ColorField } from "#/components/ui/color-field";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { Field } from "#/components/ui/field";

// A highlight colour in the default look: `ColorArea.Template.Simple`, the
// saturation (across) and brightness (up) of one hue. Drag the thumb or use
// the arrows: both axes move from either of its sliders, and the focus
// follows the axis a key moved. The swatch and the hex field share the
// area's value. The area's ground is the colour being picked, never a
// palette. Then the area composed from its parts over red and green, and a
// disabled area.
const value = ref<Color | string>("hsb(200, 70%, 85%)");

function setValue(next: Color | string | null) {
    if (next) value.value = next;
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-xs flex-col gap-3">
            <ColorArea.Template.Simple v-model:value="value" aria-label="Highlight color" />
            <div class="flex items-center gap-3">
                <ColorSwatch :color="value" aria-label="Highlight color" />
                <Field.Row>
                    <ColorField.Root :value="value" @update:value="setValue">
                        <ColorField.Input aria-label="Highlight color, hex" />
                    </ColorField.Root>
                </Field.Row>
            </div>
        </div>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">red and green, from the parts</span>
                <ColorArea.Root
                    aria-label="Red and green"
                    default-value="rgb(120, 60, 200)"
                    x-channel="red"
                    y-channel="green"
                    class="size-40"
                >
                    <ColorArea.Thumb>
                        <ColorArea.Input axis="x" aria-label="Red" />
                        <ColorArea.Input axis="y" aria-label="Green" />
                    </ColorArea.Thumb>
                </ColorArea.Root>
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <ColorArea.Template.Simple
                    aria-label="Color, disabled"
                    default-value="hsb(340, 60%, 70%)"
                    disabled
                    class="size-40"
                />
            </div>
        </div>
    </div>
</template>
