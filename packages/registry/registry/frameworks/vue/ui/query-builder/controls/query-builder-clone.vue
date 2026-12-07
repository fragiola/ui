<script setup lang="ts">
import { useQueryBuilder, useRule } from "@fragiola/query-builder-vue";
import { CopyIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// Clone — `node.clone` of a rule or a group, after it: an icon button, named
// "Duplicate" unless given an `aria-label`. Acts on the
// enclosing `QueryBuilder.Rule` or `Group` unless given `node-id` — never
// the root group, which is the query. Every other attribute falls through to
// Clickable.Button.
const props = withDefaults(
    defineProps<{
        /** The node (default: the enclosing `QueryBuilder.Rule` or `Group`). */
        nodeId?: string;
        ariaLabel?: string;
    }>(),
    { ariaLabel: "Duplicate" },
);

const { model } = useQueryBuilder();
const { state } = useRule(() => props.nodeId);
</script>

<template>
    <Clickable.Button
        variant="icon"
        shape="square"
        size="sm"
        :aria-label="props.ariaLabel"
        :disabled="state.disabled"
        @click="model.run('node.clone', { nodeId: state.nodeId })"
    >
        <slot><CopyIcon aria-hidden="true" /></slot>
    </Clickable.Button>
</template>
