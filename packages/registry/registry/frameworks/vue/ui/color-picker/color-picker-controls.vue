<script setup lang="ts">
import type { Color } from "@fragiola/primitives-vue/color-swatch";
import { color } from "#/families/color";
import { ColorArea } from "#/ui/color-area";
import { ColorField } from "#/ui/color-field";
import { ColorSlider } from "#/ui/color-slider";
import { ColorSwatch } from "#/ui/color-swatch";
import { ColorSwatchPicker } from "#/ui/color-swatch-picker";
import { Field } from "#/ui/field";

type Swatch = Color | string | { value: Color | string; label: string };

// Controls — the common picker's controls, bound to the picker around them:
// the area (saturation and brightness), a hue and an alpha slider, the
// colour's swatch beside its hex field, and the swatches when there are any.
// The popover's template shows the same controls in its popup. It takes no
// class of its own (several elements, no root): its members are bound
// as they are.
const props = defineProps<{ swatches?: readonly Swatch[] }>();
</script>

<template>
    <ColorArea.Template.Simple />
    <ColorSlider.Root channel="hue" color-space="hsb">
        <ColorSlider.Track>
            <ColorSlider.Thumb aria-label="Hue" />
        </ColorSlider.Track>
    </ColorSlider.Root>
    <ColorSlider.Root channel="alpha">
        <ColorSlider.Track>
            <ColorSlider.Thumb aria-label="Alpha" />
        </ColorSlider.Track>
    </ColorSlider.Root>
    <div v-bind="{ class: color.pickerValue() }">
        <ColorSwatch v-bind="{ class: color.pickerSwatch() }" />
        <Field.Row>
            <ColorField.Root>
                <ColorField.Input aria-label="Hex color" />
            </ColorField.Root>
        </Field.Row>
    </div>
    <ColorSwatchPicker.Template.Simple
        v-if="props.swatches && props.swatches.length > 0"
        aria-label="Swatches"
        :colors="props.swatches"
    />
</template>
