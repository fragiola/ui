<script setup lang="ts">
import { ColorSwatchPicker as ColorSwatchPickerPrimitive } from "@fragiola/primitives-vue/color-swatch-picker";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Root — the list (`swatchPicker`), wrapping into rows; name it
// (`aria-label`, or a Field's label). `v-model:value` and `name` fall
// through to Fragiola Primitives' ColorSwatchPicker.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorSwatchPickerPrimitive.Root data-slot="color-swatch-picker" :class="cn(color.swatchPicker(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSwatchPickerPrimitive.Root>
</template>
