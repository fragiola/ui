<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — the raised box (`foundation.raised`), a column. A surface-tier
// palette class (`palette-surface-*`) replaces `raised`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="card" :class="cn(foundation.raised(), 'flex flex-col gap-6 py-6 text-sm', props.class)"><slot /></div>
</template>
