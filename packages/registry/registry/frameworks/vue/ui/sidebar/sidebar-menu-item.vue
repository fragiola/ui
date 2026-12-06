<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// MenuItem — one row: a button, and optionally an action or a badge.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <li data-slot="sidebar-menu-item" :class="cn('group/menu-item relative', props.class)"><slot /></li>
</template>
