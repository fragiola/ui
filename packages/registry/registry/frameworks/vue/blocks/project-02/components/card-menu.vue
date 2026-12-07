<script setup lang="ts">
import { ArrowRightIcon, CopyIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";
import { type Card, COLUMNS, type ColumnId } from "#/blocks/project-02/data";
import { DropdownMenu } from "#/ui/dropdown-menu";

// A card's actions: open it, move it to another column (the way to move
// without dragging), duplicate it, delete it. The trigger is named after
// the card, so a screen reader hears whose actions they are.
const props = defineProps<{ card: Card; column: ColumnId }>();

const emit = defineEmits<{
    open: [];
    move: [to: ColumnId];
    duplicate: [];
    delete: [];
}>();
</script>

<template>
    <DropdownMenu.Root>
        <DropdownMenu.Trigger
            :as="Clickable.Button"
            variant="icon"
            shape="square"
            size="sm"
            class="-me-1.5 -mt-1"
            :aria-label="`Actions for ${props.card.title}`"
        >
            <MoreHorizontalIcon />
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end">
            <DropdownMenu.Item @click="emit('open')">
                <PencilIcon />
                <span>Edit</span>
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Group>
                <DropdownMenu.Label>Move to</DropdownMenu.Label>
                <DropdownMenu.Item
                    v-for="each in COLUMNS.filter((one) => one.id !== props.column)"
                    :key="each.id"
                    @click="emit('move', each.id)"
                >
                    <ArrowRightIcon class="rtl:-scale-x-100" />
                    <span>{{ each.name }}</span>
                </DropdownMenu.Item>
            </DropdownMenu.Group>
            <DropdownMenu.Separator />
            <DropdownMenu.Item @click="emit('duplicate')">
                <CopyIcon />
                <span>Duplicate</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item class="palette-danger" @click="emit('delete')">
                <Trash2Icon />
                <span>Delete</span>
            </DropdownMenu.Item>
        </DropdownMenu.Content>
    </DropdownMenu.Root>
</template>
