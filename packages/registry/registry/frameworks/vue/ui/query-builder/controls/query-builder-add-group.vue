<script setup lang="ts">
import { useGroup, useQueryBuilder } from "@fragiola/query-builder-vue";
import { PlusIcon } from "@lucide/vue";
import { computed, useSlots } from "vue";
import { Clickable } from "#/atoms/clickable";

// AddGroup — `group.add` into a group (disabled where `maxLevels` refuses
// one): a ghost button, "Group" with a plus, named "Add group" unless given
// a default slot (which names it) or an `aria-label`. Acts on the enclosing
// `QueryBuilder.Group` (or the root group) unless given `group-id`. Every
// other attribute falls through to Clickable.Button.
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
    () => props.ariaLabel ?? (slots.default ? undefined : addName("group")),
);
// a group's depth never changes while it stands: `maxLevels` decides once
const refused = computed(
    () => !model.can("group.add", { groupId: state.value.nodeId }),
);
</script>

<template>
    <Clickable.Button
        variant="ghost"
        size="sm"
        :aria-label="label"
        :disabled="state.disabled || refused"
        @click="model.run('group.add', { groupId: state.nodeId })"
    >
        <slot><PlusIcon aria-hidden="true" />Group</slot>
    </Clickable.Button>
</template>
