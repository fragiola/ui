<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the column of label, box and description. `v-model:value` (a
// number, or `null` when empty), `min`, `max`, `step`, `format` and the
// rest fall through to Fragiola Primitives' NumberField.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NumberFieldPrimitive.Root data-slot="number-field" :class="cn('flex w-full flex-col gap-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NumberFieldPrimitive.Root>
</template>
