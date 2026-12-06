<script setup lang="ts">
import { ColorSlider as ColorSliderPrimitive } from "@fragiola/primitives-vue/color-slider";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Track — the primitive's gradient (the colour being picked, never a
// palette role), over the checkerboard for the alpha channel.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorSliderPrimitive.Track data-slot="color-slider-track" :class="cn(color.sliderTrack(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSliderPrimitive.Track>
</template>
