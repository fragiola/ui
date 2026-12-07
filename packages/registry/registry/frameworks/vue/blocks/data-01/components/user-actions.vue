<script setup lang="ts">
import {
    MoreHorizontalIcon,
    PencilIcon,
    PowerIcon,
    Trash2Icon,
} from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";
import type { User } from "#/blocks/data-01/data";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Tooltip } from "#/ui/tooltip";

// A row's actions: edit (the drawer), suspend or reactivate, and delete
// (its confirmation). The trigger is named after the row's user, so a
// screen reader hears whose actions they are. The owner cannot be
// suspended or deleted. The menu's trigger is the tooltip's, worn by a
// Clickable (React's nested `render`: the `#render` slot hands the menu
// trigger's props to the tooltip's).
const props = defineProps<{ user: User }>();
const emit = defineEmits<{
    edit: [user: User];
    delete: [user: User];
    suspend: [user: User];
}>();
</script>

<template>
    <Tooltip.Root>
        <DropdownMenu.Root>
            <DropdownMenu.Trigger>
                <template #render="{ props: trigger, children }">
                    <Tooltip.Trigger
                        :as="Clickable.Button"
                        variant="icon"
                        shape="square"
                        size="sm"
                        :aria-label="`Actions for ${props.user.name}`"
                        v-bind="trigger"
                    >
                        <component :is="children" />
                    </Tooltip.Trigger>
                </template>
                <MoreHorizontalIcon />
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end">
                <DropdownMenu.Item @click="emit('edit', props.user)">
                    <PencilIcon />
                    <span>Edit</span>
                </DropdownMenu.Item>
                <DropdownMenu.Item :disabled="props.user.role === 'Owner'" @click="emit('suspend', props.user)">
                    <PowerIcon />
                    <span>{{ props.user.status === "Suspended" ? "Reactivate" : "Suspend" }}</span>
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <DropdownMenu.Item
                    :disabled="props.user.role === 'Owner'"
                    class="palette-danger"
                    @click="emit('delete', props.user)"
                >
                    <Trash2Icon />
                    <span>Delete</span>
                </DropdownMenu.Item>
            </DropdownMenu.Content>
        </DropdownMenu.Root>
        <Tooltip.Content>Actions</Tooltip.Content>
    </Tooltip.Root>
</template>
