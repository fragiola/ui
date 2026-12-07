<script setup lang="ts">
import { DragPreview as DragPreviewPrimitive } from "@fragiola/pivot-table-vue/drag-and-drop";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// DragPreview — what follows the pointer during a pointer drag, from the drag
// and drop entry: the field's chip, lifted. Put one inside the Root; its
// content (the field's label, from its slot's state) is the consumer's.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DragPreviewPrimitive data-slot="pivot-table-drag-preview" :class="cn(pivot.dragPreview(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DragPreviewPrimitive>
</template>
