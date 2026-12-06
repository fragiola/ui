<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Status — the live region that announces the matches, visually hidden.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AutocompletePrimitive.Status data-slot="autocomplete-status" :class="cn('sr-only', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AutocompletePrimitive.Status>
</template>
