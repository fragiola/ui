<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import { ChevronRightIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// NextTrigger — a small outline icon button (Clickable.Button through `as`)
// on the raised surface, over the slides' inline end, dimmed at an end; the
// chevron mirrors in RTL. Its own content replaces the chevron.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CarouselPrimitive.NextTrigger
        data-slot="carousel-next-trigger"
        aria-label="Next slide"
        :as="Clickable.Button"
        variant="outline"
        shape="square"
        size="sm"
        :class="
            cn(
                'absolute top-1/2 z-10 -translate-y-1/2 palette-raised bg-palette-base shadow-sm',
                'end-3',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default" #default>
            <ChevronRightIcon class="rtl:rotate-180" />
        </template>
    </CarouselPrimitive.NextTrigger>
</template>
