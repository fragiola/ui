<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Group — a column of items under a GroupLabel.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AutocompletePrimitive.Group data-slot="autocomplete-group" :class="cn('flex flex-col gap-1', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AutocompletePrimitive.Group>
</template>
