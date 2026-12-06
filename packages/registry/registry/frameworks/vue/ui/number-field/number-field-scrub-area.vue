<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// ScrubArea — a label-sized area that changes the value while dragged
// sideways.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NumberFieldPrimitive.ScrubArea data-slot="number-field-scrub-area" :class="cn('inline-flex w-fit cursor-ew-resize items-center gap-1 select-none', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NumberFieldPrimitive.ScrubArea>
</template>
