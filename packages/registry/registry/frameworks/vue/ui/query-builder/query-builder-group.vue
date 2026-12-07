<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    QueryBuilder as QueryBuilderPrimitive,
    type RenderSlotProps,
    type GroupState,
    type QueryBuilderTypes,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Group — a group (`role="group"`): a bordered block. Name it (`aria-label`,
// or `aria-labelledby` its header). Without `node-id`, the enclosing node's
// group, else the root group. `as` and the `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (state: GroupState<T>) => unknown;
    render?: (scope: RenderSlotProps<GroupState>) => unknown;
}>();
</script>

<template>
    <QueryBuilderPrimitive.Group
        data-slot="query-builder-group"
        :node-id="props.nodeId"
        :class="cn(query.group(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state" />
        </template>
    </QueryBuilderPrimitive.Group>
</template>
