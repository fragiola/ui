<script setup lang="ts">
import { Slider as SliderPrimitive } from "@fragiola/primitives-vue/slider";
import type { HTMLAttributes } from "vue";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Indicator — the fill, from the inline start (the primitive sets it with
// logical properties, so it inverts under RTL).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SliderPrimitive.Indicator
        data-slot="slider-indicator"
        :class="
            cn(
                track.fill(),
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SliderPrimitive.Indicator>
</template>
