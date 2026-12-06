<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// ItemGroup — the scroller (native scrolling with CSS snapping), its own
// ring (`focusInset`) when it is the tab stop.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CarouselPrimitive.ItemGroup
        data-slot="carousel-item-group"
        :class="cn(foundation.focusInset(), 'rounded-lg data-dragging:cursor-grabbing', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CarouselPrimitive.ItemGroup>
</template>
