<script setup lang="ts">
import { SearchIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Icon — the search glass, a `field.inset` at the inline start (secondary),
// unless given content.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="search-field-icon" aria-hidden="true" :class="cn(field.inset(), 'self-stretch', props.class)">
        <slot><SearchIcon /></slot>
    </span>
</template>
