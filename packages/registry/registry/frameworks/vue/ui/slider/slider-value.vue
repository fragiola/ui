<script setup lang="ts">
import { Slider as SliderPrimitive } from "@fragiola/primitives-vue/slider";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Value — the formatted value, secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SliderPrimitive.Value
        data-slot="slider-value"
        :class="
            cn(
                'text-sm text-palette-accent/85',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SliderPrimitive.Value>
</template>
