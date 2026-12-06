<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Footer — a row of actions.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="card-footer" :class="cn('flex items-center gap-2 px-6', props.class)"><slot /></div>
</template>
