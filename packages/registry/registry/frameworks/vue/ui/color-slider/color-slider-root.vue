<script setup lang="ts">
import { ColorSlider as ColorSliderPrimitive } from "@fragiola/primitives-vue/color-slider";
import type { HTMLAttributes } from "vue";
import { color } from "#/families/color";
import { cn } from "#/lib/cn";

// Root — the group: the label and the value on one line, the track under
// them (a column when vertical). `channel`, `v-model:value` and
// `orientation` fall through to Fragiola Primitives' ColorSlider.Root.
const props = defineProps<{
    channel:
        | "red"
        | "green"
        | "blue"
        | "hue"
        | "saturation"
        | "lightness"
        | "brightness"
        | "alpha";
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <ColorSliderPrimitive.Root data-slot="color-slider" :channel="props.channel" :class="cn(color.slider(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorSliderPrimitive.Root>
</template>
