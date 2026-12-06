<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { LINK_TEXT } from "./classes";
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <a :class="cn(LINK_TEXT, props.class)"><slot /></a>
</template>
