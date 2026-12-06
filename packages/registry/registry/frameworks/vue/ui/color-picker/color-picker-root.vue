<script setup lang="ts">
import { ColorPicker as ColorPickerPrimitive } from "@fragiola/primitives-vue/color-picker";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the picker's group, a column of its controls. `v-model:value`,
// `v-model:format` and `name` fall through to Fragiola Primitives'
// ColorPicker.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorPickerPrimitive.Root data-slot="color-picker" :class="cn('group/color-picker flex flex-col gap-3', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorPickerPrimitive.Root>
</template>
