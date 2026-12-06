<script setup lang="ts">
import { ColorSlider as ColorSliderPrimitive } from "@fragiola/primitives-vue/color-slider";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Thumb — the knob with the colour inside, `focus` (it is the slider).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorSliderPrimitive.Thumb data-slot="color-slider-thumb" :class="cn(color.sliderThumb(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSliderPrimitive.Thumb>
</template>
