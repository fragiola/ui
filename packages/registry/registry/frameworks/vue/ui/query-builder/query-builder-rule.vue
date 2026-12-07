<script setup lang="ts">
import {
    QueryBuilder as QueryBuilderPrimitive,
    type RenderSlotProps,
    type RuleState,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Rule — a rule: a row of its handle, its controls and its actions.
// Invalid, it is `palette-danger` by inheritance (its controls turn red).
// Without `node-id`, the enclosing Rules item's rule. `as` and the
// `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (state: RuleState) => unknown;
    render?: (scope: RenderSlotProps<RuleState>) => unknown;
}>();
</script>

<template>
    <QueryBuilderPrimitive.Rule
        data-slot="query-builder-rule"
        :node-id="props.nodeId"
        :class="cn(query.rule(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state" />
        </template>
    </QueryBuilderPrimitive.Rule>
</template>
