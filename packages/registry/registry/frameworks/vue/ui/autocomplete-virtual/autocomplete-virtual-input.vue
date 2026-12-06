<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Input — a bare field control: no border, background, height or ring of
// its own (the row draws them); `field-control` lights the row's ring on
// focus. `min-w-0` lets it shrink in the row. `v-model` (the text) falls
// through to the primitive's Root, not here.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AutocompletePrimitive.Input data-slot="autocomplete-input" :class="cn('field-control min-w-0 flex-1 bg-transparent text-sm text-palette-accent outline-none placeholder:text-palette-accent/85', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AutocompletePrimitive.Input>
</template>
