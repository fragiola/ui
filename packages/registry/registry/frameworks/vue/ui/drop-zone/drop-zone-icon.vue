<script setup lang="ts">
import { UploadCloudIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// Icon — the featured icon at the zone's top (`file.icon`), an upload
// cloud by default.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="drop-zone-icon" aria-hidden="true" :class="cn(file.icon(), props.class)">
        <slot><UploadCloudIcon /></slot>
    </span>
</template>
