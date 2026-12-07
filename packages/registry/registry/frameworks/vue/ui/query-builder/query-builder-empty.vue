<script setup lang="ts">
import {
    QueryBuilder as QueryBuilderPrimitive,
    type RenderSlotProps,
    type EmptyState,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Empty — a group's empty state: rendered only while the group has no
// children. Its message and actions are the consumer's. Put it beside the
// group's Rules, never inside. `as` and the `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (state: EmptyState) => unknown;
    render?: (scope: RenderSlotProps<EmptyState>) => unknown;
}>();
</script>

<template>
    <QueryBuilderPrimitive.Empty
        data-slot="query-builder-empty"
        :node-id="props.nodeId"
        :class="cn(query.empty(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state" />
        </template>
    </QueryBuilderPrimitive.Empty>
</template>
