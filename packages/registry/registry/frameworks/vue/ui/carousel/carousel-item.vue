<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Item — one slide, at its `index`.
const props = defineProps<{
    index: number;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <CarouselPrimitive.Item
        data-slot="carousel-item"
        :index="props.index"
        :class="cn('min-w-0', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CarouselPrimitive.Item>
</template>
