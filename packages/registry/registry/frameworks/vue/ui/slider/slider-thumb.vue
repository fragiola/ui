<script setup lang="ts">
import { Slider as SliderPrimitive } from "@fragiola/primitives-vue/slider";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Thumb — the foundation's `knob` ringed in `ring`, the fill's colour, so
// it reads as the tip of the fill. Its focus is `focusNested`: the
// focusable is the primitive's hidden range input. The primitive places it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SliderPrimitive.Thumb
        data-slot="slider-thumb"
        :class="
            cn(
                foundation.knob(),
                foundation.focusNested(),
                'absolute block size-4 rounded-full border-2 border-palette-ring',
                'transition-transform duration-150 data-[dragging]:scale-110',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SliderPrimitive.Thumb>
</template>
