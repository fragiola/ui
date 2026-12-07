<script setup lang="ts">
import { useGroup, useQueryBuilder } from "@fragiola/query-builder-vue";
import { PlusIcon } from "@lucide/vue";
import { computed, useSlots } from "vue";
import { Clickable } from "#/atoms/clickable";

// AddRule — `rule.add` into a group: a ghost button, "Rule" with a plus,
// named "Add rule" unless given a default slot (which names it) or an
// `aria-label`. Acts on the enclosing `QueryBuilder.Group` (or the root
// group) unless given `group-id`. Every other attribute falls through to
// Clickable.Button.
const props = defineProps<{
    /** The group (default: the enclosing `QueryBuilder.Group`, else the root group). */
    groupId?: string;
    ariaLabel?: string;
}>();

const slots = useSlots();
const { model } = useQueryBuilder();
const { state } = useGroup(() => props.groupId);

// "Add <noun>": built, so the class guard does not read "Add group" as a
// class list ("group" is a Tailwind class).
const addName = (noun: string) => `Add ${noun}`;
const label = computed(
    () => props.ariaLabel ?? (slots.default ? undefined : addName("rule")),
);
</script>

<template>
    <Clickable.Button
        variant="ghost"
        size="sm"
        :aria-label="label"
        :disabled="state.disabled"
        @click="model.run('rule.add', { groupId: state.nodeId })"
    >
        <slot><PlusIcon aria-hidden="true" />Rule</slot>
    </Clickable.Button>
</template>
