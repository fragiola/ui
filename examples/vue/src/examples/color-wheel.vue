<script setup lang="ts">
import { ref } from "vue";
import { ColorField } from "#/components/ui/color-field";
import { type Color, ColorSwatch } from "#/components/ui/color-swatch";
import { ColorWheel } from "#/components/ui/color-wheel";
import { Field } from "#/components/ui/field";

// A theme's hue in the default look: `ColorWheel.Template.Simple`, a ring of
// every hue. Press or drag on the ring, or use the arrows (they wrap past
// 360°). The swatch and the hue field (a ColorField with `channel="hue"`, a
// spinbutton) share the wheel's value. Then a smaller, thinner ring and a
// disabled wheel.
const value = ref<Color | string>("hsl(160, 70%, 45%)");

function setValue(next: Color | string | null) {
    if (next) value.value = next;
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex flex-wrap items-center gap-6">
            <ColorWheel.Template.Simple v-model:value="value" aria-label="Theme hue" />
            <div class="flex w-40 flex-col gap-3">
                <ColorSwatch :color="value" aria-label="Theme color" class="h-16 w-full" />
                <Field.Row>
                    <ColorField.Root channel="hue" :value="value" @update:value="setValue">
                        <ColorField.Input aria-label="Theme hue, degrees" />
                    </ColorField.Root>
                </Field.Row>
            </div>
        </div>

        <div class="flex flex-wrap items-start gap-x-10 gap-y-6">
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">outerRadius 64, innerRadius 52</span>
                <ColorWheel.Template.Simple
                    aria-label="Hue, small"
                    default-value="hsl(30, 90%, 55%)"
                    :outer-radius="64"
                    :inner-radius="52"
                />
            </div>
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <ColorWheel.Template.Simple
                    aria-label="Hue, disabled"
                    default-value="hsl(280, 60%, 55%)"
                    :outer-radius="64"
                    :inner-radius="52"
                    disabled
                />
            </div>
        </div>
    </div>
</template>
