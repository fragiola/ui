<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// ItemError — a rejected file's reason, in place of its size (`file.meta`,
// red by the Item's palette).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="file-upload-item-error" :class="cn(file.meta(), props.class)"><slot /></span>
</template>
