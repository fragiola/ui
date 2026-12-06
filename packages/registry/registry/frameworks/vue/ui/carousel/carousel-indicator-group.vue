<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// IndicatorGroup — the slide picker's row of dots (a column when vertical).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CarouselPrimitive.IndicatorGroup
        data-slot="carousel-indicator-group"
        :class="cn('flex items-center justify-center gap-1 data-[orientation=vertical]:flex-col', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CarouselPrimitive.IndicatorGroup>
</template>
