<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// InputGroup — the box: `field.row` with the input and its buttons in a
// row. No style of its own.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.InputGroup data-slot="combobox-input-group" :class="cn(field.row(), 'flex-row items-center gap-1.5 px-3 py-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.InputGroup>
</template>
