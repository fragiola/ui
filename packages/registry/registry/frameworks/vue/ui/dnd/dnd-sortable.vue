<script setup lang="ts">
import {
    Sortable as SortablePrimitive,
    type SortableState,
} from "@fragiola/dnd-vue/sortable";
import type { HTMLAttributes } from "vue";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// Sortable — makes its one child an item of its `group`'s list. A list
// needs no container part; SortableGroup marks one when the list must take
// items while empty, or at its end. The options and `@sort-end` fall
// through; `:translate="false"` adds `placeholder`.
const props = withDefaults(
    defineProps<{
        id: string | number;
        index: number;
        group: string;
        translate?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { translate: undefined },
);

defineSlots<{ default?: (scope: { state: SortableState }) => unknown }>();
</script>

<template>
    <SortablePrimitive
        :id="props.id"
        :index="props.index"
        :group="props.group"
        :translate="props.translate"
        :class="cn(drag.sortable(), props.translate === false && drag.placeholder(), props.class)"
        v-slot="scope"
    >
        <slot v-bind="scope" />
    </SortablePrimitive>
</template>
