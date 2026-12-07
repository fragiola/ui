<script setup lang="ts">
import {
    type NotState,
    QueryBuilder as QueryBuilderPrimitive,
    type RenderSlotProps,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// Not — a group's negation, a toggle (`aria-pressed`): Clickable's small
// outline button, `current` while pressed. "Not" unless given a default
// slot. `as` and the `#render` slot fall through.
const props = defineProps<{ nodeId?: string; class?: HTMLAttributes["class"] }>();

defineSlots<{
    default?: (state: NotState) => unknown;
    render?: (scope: RenderSlotProps<NotState>) => unknown;
}>();
</script>

<template>
    <QueryBuilderPrimitive.Not
        data-slot="query-builder-not"
        :node-id="props.nodeId"
        :class="cn(clickable({ variant: 'outline', size: 'sm' }), query.not(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="state">
            <slot v-bind="state">Not</slot>
        </template>
    </QueryBuilderPrimitive.Not>
</template>
