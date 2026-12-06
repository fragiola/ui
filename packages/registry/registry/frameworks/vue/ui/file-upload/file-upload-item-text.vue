<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// ItemText — the name and the size beside the preview (`file.text`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="file-upload-item-text" :class="cn(file.text(), props.class)"><slot /></div>
</template>
