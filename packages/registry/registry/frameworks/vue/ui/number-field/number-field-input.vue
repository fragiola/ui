<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the bare control (`field.control`), its numbers tabular.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NumberFieldPrimitive.Input data-slot="number-field-input" :class="cn(field.control(), 'tabular-nums', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NumberFieldPrimitive.Input>
</template>
