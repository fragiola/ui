<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import { PlusIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Increment — a field addon (`field.addon`), the `soft` adornment, as a
// button, on the inline-end side by default (`side`, written as `data-side` like
// Field.Addon's). Named "Increase" unless an `aria-label` is given; held, it
// repeats (Fragiola Primitives).
const props = withDefaults(
    defineProps<{
        side?: "inline-start" | "inline-end";
        class?: HTMLAttributes["class"];
    }>(),
    { side: "inline-end" },
);
</script>

<template>
    <NumberFieldPrimitive.Increment
        data-slot="number-field-increment"
        :data-side="props.side"
        aria-label="Increase"
        :class="
            cn(
                field.addon(),
                foundation.focusInset(),
                foundation.disabled(),
                'cursor-pointer px-2.5 text-palette-accent transition-colors duration-150 hover:text-palette-contrast',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default && !$slots.render" #default>
            <PlusIcon />
        </template>
    </NumberFieldPrimitive.Increment>
</template>
