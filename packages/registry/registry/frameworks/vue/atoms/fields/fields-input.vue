<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { type ControlValue, controlText } from "#/lib/base";
import { cn } from "#/lib/cn";

// Bare control — text. No border, background, focus ring, invalid state or
// theme: all of that lives on the field row around it. Fragiola Primitives'
// Field.Control gives the a11y wiring inside <Field.Root>; outside, it works
// as a plain input. It takes an input's value (`ControlValue`), as in React;
// `v-model:value`, `disabled` and every native attribute fall through.
const props = defineProps<{
    value?: ControlValue;
    defaultValue?: ControlValue;
    class?: HTMLAttributes["class"];
}>();
// `v-model:value`: Vue keeps a declared prop's `update:value` listener off the
// root, so it is re-emitted.
const emit = defineEmits<{ "update:value": [value: string] }>();
</script>

<template>
    <FieldPrimitive.Control
        data-slot="input"
        :class="cn(field.control(), props.class)"
        :value="controlText(props.value)"
        :default-value="controlText(props.defaultValue)"
        @update:value="(value: string) => emit('update:value', value)"
    />
</template>
