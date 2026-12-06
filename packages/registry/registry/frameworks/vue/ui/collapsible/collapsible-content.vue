<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { disclosure } from "#/families/disclosure";
import { cn } from "#/lib/cn";

// Content — the padded body inside the panel.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="collapsible-content" :class="cn(disclosure.content(), props.class)"><slot /></div>
</template>
