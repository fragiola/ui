<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Indicator — a dot in a 24px target: the button carries the focus ring, the
// dot inside it the `rail` or, on the current page, `checked` (the `ring`).
// The consumer's content (an sr-only name) stays beside the dot; a `#render`
// slot gets both as its `children`.
const props = defineProps<{
    index: number;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <CarouselPrimitive.Indicator
        data-slot="carousel-indicator"
        :index="props.index"
        :class="cn(foundation.focus(), 'flex size-6 cursor-pointer items-center justify-center rounded-full', props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="{ state }">
            <span
                aria-hidden="true"
                :data-checked="state.current ? '' : undefined"
                :class="cn(foundation.rail(), foundation.checked(), 'size-2 rounded-full transition-colors duration-150')"
            />
            <slot />
        </template>
    </CarouselPrimitive.Indicator>
</template>
