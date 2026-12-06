<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// MenuSub — one level down: a line on the inline-start side (it flips
// under RTL). Hidden in icon mode: an icon rail has no depth.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ul data-slot="sidebar-menu-sub" :class="cn('mx-3.5 flex min-w-0 flex-col gap-1 border-s border-palette-line px-2.5 py-0.5', 'group-data-[collapsible=icon]/sidebar:hidden', props.class)"><slot /></ul>
</template>
