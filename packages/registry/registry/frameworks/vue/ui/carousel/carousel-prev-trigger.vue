<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import { ChevronLeftIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// PrevTrigger — a small outline icon button (Clickable.Button through `as`)
// on the raised surface, over the slides' inline start, dimmed at an end; the
// chevron mirrors in RTL. Its own content replaces the chevron.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CarouselPrimitive.PrevTrigger
        data-slot="carousel-prev-trigger"
        aria-label="Previous slide"
        :as="Clickable.Button"
        variant="outline"
        shape="square"
        size="sm"
        :class="
            cn(
                'absolute top-1/2 z-10 -translate-y-1/2 palette-raised bg-palette-base shadow-sm',
                'start-3',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default" #default>
            <ChevronLeftIcon class="rtl:rotate-180" />
        </template>
    </CarouselPrimitive.PrevTrigger>
</template>
