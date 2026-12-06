<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import { MinusIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Decrement — a field addon (`field.addon`), the `soft` adornment, as a
// button, on the inline-start side by default (`side`, written as `data-side` like
// Field.Addon's). Named "Decrease" unless an `aria-label` is given; held, it
// repeats (Fragiola Primitives).
const props = withDefaults(
    defineProps<{
        side?: "inline-start" | "inline-end";
        class?: HTMLAttributes["class"];
    }>(),
    { side: "inline-start" },
);
</script>

<template>
    <NumberFieldPrimitive.Decrement
        data-slot="number-field-decrement"
        :data-side="props.side"
        aria-label="Decrease"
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
            <MinusIcon />
        </template>
    </NumberFieldPrimitive.Decrement>
</template>
