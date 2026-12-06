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
</script>

<template>
    <FieldPrimitive.Control
        data-slot="input"
        :class="cn(field.control(), props.class)"
        :value="controlText(props.value)"
        :default-value="controlText(props.defaultValue)"
    />
</template>
