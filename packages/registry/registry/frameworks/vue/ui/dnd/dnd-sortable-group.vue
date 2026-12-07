<script setup lang="ts">
import {
    SortableGroup as SortableGroupPrimitive,
    type SortableGroupState,
} from "@fragiola/dnd-vue/sortable";
import type { HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// SortableGroup — marks its one child as its `group`'s container. The
// options fall through.
const props = defineProps<{ group: string; class?: HTMLAttributes["class"] }>();

defineSlots<{ default?: (scope: { state: SortableGroupState }) => unknown }>();
</script>

<template>
    <SortableGroupPrimitive :group="props.group" :class="cn(drag.sortableGroup(), props.class)" v-slot="scope">
        <slot v-bind="scope" />
    </SortableGroupPrimitive>
</template>
