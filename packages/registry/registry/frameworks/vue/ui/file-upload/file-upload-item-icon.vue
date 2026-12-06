<script setup lang="ts">
import { FileIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// ItemIcon — the type icon for any file without a preview, the same square.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="file-upload-item-icon" aria-hidden="true" :class="cn(file.preview(), props.class)"><slot><FileIcon /></slot></span>
</template>
