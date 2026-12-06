<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Actions — the row of actions under the text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="toast-actions" :class="cn(family.actions(), props.class)"><slot /></div>
</template>
