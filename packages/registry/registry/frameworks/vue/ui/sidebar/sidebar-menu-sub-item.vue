<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// MenuSubItem — one row of a sub-menu.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <li data-slot="sidebar-menu-sub-item" :class="cn('group/menu-sub-item relative', props.class)"><slot /></li>
</template>
