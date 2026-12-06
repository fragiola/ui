<script setup lang="ts">
import type { Color } from "@fragiola/primitives-vue/color-swatch";
import { ColorSwatchPicker as ColorSwatchPickerPrimitive } from "@fragiola/primitives-vue/color-swatch-picker";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";
import { ColorSwatch } from "#/ui/color-swatch";

// Item — one option (`swatchItem`). The primitive marks the chosen option
// `data-selected`; the foundation's `checked` reads `data-checked`, so the
// item adds it from the state through the primitive's `#render` (React's
// renderMarked), on the consumer's `#render` or `as`, else a div. Its
// content is a ColorSwatch of its `value` unless you give one (name it:
// `aria-label="Ocean"`).
const props = defineProps<{
    value: Color | string;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <ColorSwatchPickerPrimitive.Item
        data-slot="color-swatch-picker-item"
        :value="props.value"
        :class="cn(color.swatchItem(), props.class)"
    >
        <template #render="{ props: part, state, children }">
            <slot
                v-if="$slots.render"
                name="render"
                :props="{ ...part, 'data-checked': state.selected ? '' : undefined }"
                :state="state"
                :children="children"
            />
            <component
                :is="props.as ?? 'div'"
                v-else
                v-bind="part"
                :data-checked="state.selected ? '' : undefined"
                ><component :is="children"
            /></component>
        </template>
        <template #default="scope">
            <slot v-bind="scope ?? {}"><ColorSwatch :color="props.value" /></slot>
        </template>
    </ColorSwatchPickerPrimitive.Item>
</template>
