<script setup lang="ts">
import { DropZone as DropZonePrimitive } from "@fragiola/primitives-vue/drop-zone";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// Root — the target, a button (`file.dropZone`): a dashed `line` box; while
// files are dragged over it, the dashed `ring` drop outline. Its content
// names it; an icon-only one takes an `aria-label`. `accept`, `multiple`,
// `disabled`, `announcement` and the `@file-drop` listener fall through to
// Fragiola Primitives' DropZone.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DropZonePrimitive.Root data-slot="drop-zone" :class="cn(file.dropZone(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DropZonePrimitive.Root>
</template>
