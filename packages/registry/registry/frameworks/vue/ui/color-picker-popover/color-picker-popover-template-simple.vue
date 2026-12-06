<script setup lang="ts">
import { ColorPickerPopover as ColorPickerPopoverPrimitive } from "@fragiola/primitives-vue/color-picker-popover";
import type { Color } from "@fragiola/primitives-vue/color-swatch";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { ColorPicker, colorPickerParts } from "#/ui/color-picker";
import Content from "./color-picker-popover-content.vue";
import Trigger from "./color-picker-popover-trigger.vue";

type Swatch = Color | string | { value: Color | string; label: string };

// Template.Simple — the common popover picker: a swatch trigger and, in the
// popup, the area, a hue and an alpha slider, the swatch and hex field and
// `swatches`. Every other ColorPicker.Root attribute (`v-model:value`,
// `name`) falls through to the picker; `class`, `id` and the trigger's name
// (`aria-label`, default "Color"; `aria-labelledby`) go to the trigger.
const props = defineProps<{
    swatches?: readonly Swatch[];
    id?: string;
    ariaLabel?: string;
    ariaLabelledby?: string;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <ColorPicker.Root>
        <ColorPickerPopoverPrimitive.Root>
            <Trigger
                :id="props.id"
                :class="cn(props.class)"
                :aria-label="props.ariaLabelledby === undefined ? (props.ariaLabel ?? 'Color') : props.ariaLabel"
                :aria-labelledby="props.ariaLabelledby"
            />
            <Content aria-label="Choose color">
                <colorPickerParts.Controls :swatches="props.swatches" />
            </Content>
        </ColorPickerPopoverPrimitive.Root>
    </ColorPicker.Root>
</template>
