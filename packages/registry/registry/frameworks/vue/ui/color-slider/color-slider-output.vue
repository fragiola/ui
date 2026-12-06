<script setup lang="ts">
import { ColorSlider as ColorSliderPrimitive } from "@fragiola/primitives-vue/color-slider";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Output — the channel's text (`120°`, `50%`), secondary.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorSliderPrimitive.Output
        data-slot="color-slider-output"
        :class="cn(foundation.secondary(), 'justify-self-end text-sm tabular-nums', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSliderPrimitive.Output>
</template>
