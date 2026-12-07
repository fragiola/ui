<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Header — a group's header: its handle, combinator, NOT and Actions, on one
// line.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="query-builder-header" :class="cn(query.header(), props.class)">
        <slot />
    </div>
</template>
