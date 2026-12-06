<script setup lang="ts">
import { Slider as SliderPrimitive } from "@fragiola/primitives-vue/slider";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Control — `field-control` is the marker the `field-focus` variant
// matches: the row's outline fires when this is focused. `touch-none` keeps
// a drag from panning the page; the cross-axis padding gives the thumb room.
// No border, no background, no height: the row owns the box.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SliderPrimitive.Control
        data-slot="slider-control"
        :class="
            cn(
                'field-control relative flex w-full touch-none items-center py-2.5 outline-none',
                'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:px-2.5 data-[orientation=vertical]:py-2.5',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SliderPrimitive.Control>
</template>
