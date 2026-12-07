<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Actions — the actions of a header or a rule (AddRule, AddGroup, Clone,
// Remove), at the inline end.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="query-builder-actions" :class="cn(query.actions(), props.class)">
        <slot />
    </div>
</template>
