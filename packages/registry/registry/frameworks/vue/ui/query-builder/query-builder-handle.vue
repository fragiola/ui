<script setup lang="ts">
import {
    type HandleState,
    QueryBuilder as QueryBuilderPrimitive,
    type RenderSlotProps,
} from "@fragiola/query-builder-vue";
import { GripVerticalIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Handle — a node's handle: the structure's tab stop and, with
// dragAndDrop(), the drag handle. A grip icon unless given a default slot;
// name it (`aria-label`). `as` and the `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (state: HandleState) => unknown;
    render?: (scope: RenderSlotProps<HandleState>) => unknown;
}>();
</script>

<template>
    <QueryBuilderPrimitive.Handle
        data-slot="query-builder-handle"
        :node-id="props.nodeId"
        :class="cn(query.handle(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state"><GripVerticalIcon aria-hidden="true" /></slot>
        </template>
    </QueryBuilderPrimitive.Handle>
</template>
