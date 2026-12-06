<script setup lang="ts">
import { ColorWheel as ColorWheelPrimitive } from "@fragiola/primitives-vue/color-wheel";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Thumb — the knob with the colour inside, `focus` (it is the slider);
// name it (`aria-label="Hue"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorWheelPrimitive.Thumb data-slot="color-wheel-thumb" :class="cn(color.wheelThumb(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorWheelPrimitive.Thumb>
</template>
