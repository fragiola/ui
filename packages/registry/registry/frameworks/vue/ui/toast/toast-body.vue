<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Body — the title, the description and the actions, in a column.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="toast-body" :class="cn(family.body(), props.class)"><slot /></div>
</template>
