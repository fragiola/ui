<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type GroupCombinatorState,
    QueryBuilder as QueryBuilderPrimitive,
    type QueryBuilderTypes,
    type RenderSlotProps,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Combinator — the combinator as the package's button: a press switches the
// group to the next one. Clickable's small outline button; its name unless
// given a default slot. CombinatorControl shows them all side by side
// instead. `as` and the `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (state: GroupCombinatorState<T>) => unknown;
    render?: (scope: RenderSlotProps<GroupCombinatorState>) => unknown;
}>();
</script>

<template>
    <QueryBuilderPrimitive.Combinator
        data-slot="query-builder-combinator"
        :node-id="props.nodeId"
        :class="cn(clickable({ variant: 'outline', size: 'sm' }), query.combinator(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state">{{ state.combinator }}</slot>
        </template>
    </QueryBuilderPrimitive.Combinator>
</template>
