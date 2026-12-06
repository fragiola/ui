<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Group — the box, `field.row` (the stroke, the radius, the ring), around
// the steppers and the input.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NumberFieldPrimitive.Group data-slot="number-field-group" :class="cn(field.row(), 'flex-nowrap', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NumberFieldPrimitive.Group>
</template>
