<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type QueryBuilderTypes,
    useGroupCombinator,
} from "@fragiola/query-builder-vue";
import type { HTMLAttributes } from "vue";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { SegmentedControl } from "#/ui/segmented-control";
import { type Labels, wordFor } from "../labels";

// CombinatorControl — a group's combinator as a segmented control: every
// configured combinator side by side, the group's checked — the registry's
// SegmentedControl (one tab stop, the arrows move and check, RTL), wired by
// the package's `useGroupCombinator`. Each combinator shows its name, upper
// case (AND, OR), unless `labels` names it. The group is the enclosing
// `QueryBuilder.Group` unless given `group-id`. Named "Combinator" unless
// given an `aria-label`. `QueryBuilder.Combinator`, the package's button, is
// the compact alternative: a press switches to the next one.
const props = withDefaults(
    defineProps<{
        /** The group (default: the enclosing `QueryBuilder.Group`). */
        groupId?: string;
        /** Words for combinators, by name: their names unless given. */
        labels?: Labels;
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    { ariaLabel: "Combinator" },
);

const { state, props: control, set } = useGroupCombinator<T>(() => props.groupId);

function onValueChange(next: string | null) {
    if (next !== null) set(next as T["combinator"]);
}
</script>

<template>
    <SegmentedControl.Root
        v-bind="control"
        :aria-label="props.ariaLabel"
        :value="state.combinator"
        :disabled="state.disabled"
        :class="cn(query.combinatorControl(), props.class)"
        @update:value="onValueChange"
    >
        <SegmentedControl.Item v-for="combinator in state.combinators" :key="combinator" :value="combinator">
            {{ wordFor(combinator, props.labels, {}) }}
        </SegmentedControl.Item>
    </SegmentedControl.Root>
</template>
