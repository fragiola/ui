<script setup lang="ts">
import { SearchField as SearchFieldPrimitive } from "@fragiola/primitives-vue/search-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the bare control (`field.control`), without the browser's own
// clear button.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SearchFieldPrimitive.Input
        data-slot="search-field-input"
        :class="cn(field.control(), 'self-stretch [&::-webkit-search-cancel-button]:appearance-none', props.class)"
    />
</template>
