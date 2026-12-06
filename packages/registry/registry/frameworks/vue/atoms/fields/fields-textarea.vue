<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { type ControlValue, controlText } from "#/lib/base";
import { cn } from "#/lib/cn";

// Bare control — multiline text. Same rule as Input: no box of its own. The
// body around it is min-h-control (not fixed), so it grows with `rows`
// without a size variant. `as="textarea"` (React's `render={<textarea />}`)
// swaps the element while keeping Fragiola Primitives Field's a11y wiring.
const props = defineProps<{
    value?: ControlValue;
    defaultValue?: ControlValue;
    rows?: number;
    class?: HTMLAttributes["class"];
}>();
// `v-model:value`: Vue keeps a declared prop's `update:value` listener off the
// root, so it is re-emitted.
const emit = defineEmits<{ "update:value": [value: string] }>();
</script>

<template>
    <FieldPrimitive.Control
        data-slot="textarea"
        as="textarea"
        :rows="props.rows"
        :class="cn(field.control(), 'min-h-control', props.class)"
        :value="controlText(props.value)"
        :default-value="controlText(props.defaultValue)"
        @update:value="(value: string) => emit('update:value', value)"
    />
</template>
