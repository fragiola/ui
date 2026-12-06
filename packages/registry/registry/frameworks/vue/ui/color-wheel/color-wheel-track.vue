<script setup lang="ts">
import { ColorWheel as ColorWheelPrimitive } from "@fragiola/primitives-vue/color-wheel";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Track — the ring: the primitive's conic gradient of every hue, masked
// inside the inner radius (physical: a wheel has no direction).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorWheelPrimitive.Track data-slot="color-wheel-track" :class="cn(color.wheelTrack(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorWheelPrimitive.Track>
</template>
