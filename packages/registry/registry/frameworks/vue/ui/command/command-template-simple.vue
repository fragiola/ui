<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import type { CommandActionGroup } from "./command-types";
import Empty from "./command-empty.vue";
import Group from "./command-group.vue";
import GroupLabel from "./command-group-label.vue";
import Input from "./command-input.vue";
import Item from "./command-item.vue";
import List from "./command-list.vue";
import Root from "./command-root.vue";
import Separator from "./command-separator.vue";
import Shortcut from "./command-shortcut.vue";

// Command.Template.Simple — the common palette: the input, the groups of
// actions, the empty state. Richer empty content goes in the `#empty` slot.
const props = withDefaults(
    defineProps<{
        groups: readonly CommandActionGroup[];
        placeholder?: string;
        empty?: string;
        /** Names the input (default "Command"). */
        ariaLabel?: string;
        class?: HTMLAttributes["class"];
    }>(),
    {
        placeholder: "Type a command or search…",
        empty: "No results found.",
        ariaLabel: "Command",
    },
);
</script>

<template>
    <Root :class="cn(props.class)">
        <Input :placeholder="props.placeholder" :aria-label="props.ariaLabel" />
        <List>
            <template v-for="(group, i) in props.groups" :key="group.label">
                <Separator v-if="i > 0" />
                <Group>
                    <GroupLabel>{{ group.label }}</GroupLabel>
                    <Item
                        v-for="action in group.actions"
                        :key="action.value"
                        :value="action.value"
                        :keywords="action.keywords"
                        :disabled="action.disabled"
                        @select="(value: string) => action.onSelect?.(value)"
                    >
                        <component :is="action.icon" v-if="action.icon" />
                        <span>{{ action.label ?? action.value }}</span>
                        <Shortcut v-if="action.shortcut">{{ action.shortcut }}</Shortcut>
                    </Item>
                </Group>
            </template>
        </List>
        <Empty>
            <slot name="empty">{{ props.empty }}</slot>
        </Empty>
    </Root>
</template>
