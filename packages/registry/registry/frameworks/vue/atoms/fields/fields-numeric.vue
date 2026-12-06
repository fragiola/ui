<script setup lang="ts">
import { Field as FieldPrimitive } from "@fragiola/primitives-vue/field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { type ControlValue, controlText } from "#/lib/base";
import { cn } from "#/lib/cn";

// Bare control — numeric. The thesis test: a new control is only its middle,
// without a line of box styling. An `<input type="number">` with step, min
// and max, and keyboard increment (ArrowUp / ArrowDown by `step`, clamped),
// keeping Fragiola Primitives Field's a11y wiring. A `@keydown` of the
// consumer's runs after this one, as React's `onKeyDown`.
const props = withDefaults(
    defineProps<{
        value?: ControlValue;
        defaultValue?: ControlValue;
        min?: number;
        max?: number;
        step?: number;
        class?: HTMLAttributes["class"];
    }>(),
    { step: 1 },
);
// `v-model:value`: Vue keeps a declared prop's `update:value` listener off the
// root, so it is re-emitted.
const emit = defineEmits<{ "update:value": [value: string] }>();

function onKeydown(event: KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const input = event.currentTarget as HTMLInputElement;
    const base = Number.parseFloat(input.value);
    const current = Number.isFinite(base) ? base : 0;
    const dir = event.key === "ArrowUp" ? 1 : -1;
    const next = current + dir * (props.step ?? 1);
    const clamped =
        props.min !== undefined && Number.isFinite(props.min) && next < props.min
            ? props.min
            : props.max !== undefined && Number.isFinite(props.max) && next > props.max
              ? props.max
              : next;
    input.value = String(clamped);
}
</script>

<template>
    <FieldPrimitive.Control
        data-slot="numeric"
        type="number"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        :class="cn(field.control(), props.class)"
        :value="controlText(props.value)"
        :default-value="controlText(props.defaultValue)"
        @update:value="(value: string) => emit('update:value', value)"
        @keydown="onKeydown"
    />
</template>
