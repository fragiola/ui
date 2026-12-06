<script setup lang="ts">
import { ColorWheel as ColorWheelPrimitive } from "@fragiola/primitives-vue/color-wheel";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Root — the box (`wheel`), its size the primitive's. `v-model:value`,
// `outer-radius` and `inner-radius` (px) fall through to Fragiola
// Primitives' ColorWheel.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorWheelPrimitive.Root data-slot="color-wheel" :class="cn(color.wheel(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorWheelPrimitive.Root>
</template>
