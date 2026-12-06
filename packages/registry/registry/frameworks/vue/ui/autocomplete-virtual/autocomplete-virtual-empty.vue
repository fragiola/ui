<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Empty — what shows when nothing matches, in secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AutocompletePrimitive.Empty data-slot="autocomplete-empty" :class="cn('p-2 text-sm text-palette-accent/85 empty:hidden', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AutocompletePrimitive.Empty>
</template>
