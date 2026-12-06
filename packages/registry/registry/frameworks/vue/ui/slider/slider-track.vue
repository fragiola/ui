<script setup lang="ts">
import { Slider as SliderPrimitive } from "@fragiola/primitives-vue/slider";
import type { HTMLAttributes } from "vue";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Track — the rail, the `track` family's (Progress's and Meter's).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SliderPrimitive.Track
        data-slot="slider-track"
        :class="
            cn(
                track.rail(),
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SliderPrimitive.Track>
</template>
