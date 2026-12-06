<script setup lang="ts">
import { Carousel as CarouselPrimitive } from "@fragiola/primitives-vue/carousel";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { PrimitivesDirection } from "#/lib/primitives-backed";

// Root — the carousel's state (`slide-count`, `v-model:page`, `v-model:playing`, `loop`, …), which
// falls through to Fragiola Primitives' Carousel.Root; a column of the
// viewport and the controls. PrimitivesDirection renders its content as a
// fragment, which inherits no attribute: they are bound on the primitive.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    slideCount: number;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <PrimitivesDirection>
        <CarouselPrimitive.Root
            data-slot="carousel"
            v-bind="$attrs"
            :slide-count="props.slideCount"
            :class="cn('flex flex-col gap-3', props.class)"
        >
            <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
        </CarouselPrimitive.Root>
    </PrimitivesDirection>
</template>
