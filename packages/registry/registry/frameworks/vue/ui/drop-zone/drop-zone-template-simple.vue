<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";
import DropZoneIcon from "./drop-zone-icon.vue";
import DropZoneRoot from "./drop-zone-root.vue";

// Template.Simple — the common drop zone: the icon, a line of copy (the
// default slot, "Drop files here or click to choose" by default) and an
// optional `hint` below it (the accepted types, a size limit). Every Root
// prop and listener falls through; `class` goes to the target.
const props = defineProps<{ hint?: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DropZoneRoot :class="cn(props.class)">
        <DropZoneIcon />
        <span :class="file.text()">
            <span :class="file.label()"><slot>Drop files here or click to choose</slot></span>
            <span v-if="props.hint" :class="file.meta()">{{ props.hint }}</span>
        </span>
    </DropZoneRoot>
</template>
