<script lang="ts">
import type { SortEndEvent, SortEvent } from "@fragiola/dnd-vue/sortable";
import type { Card, ColumnId } from "#/blocks/project-02/data";

/** What a card's drag tells the board (listeners of the card's Sortable). */
export type SortHandlers = {
    onSortStart: (event: SortEvent<"sort-start">) => void;
    onSortOver: (event: SortEvent<"sort-over">) => void;
    onSortEnd: (event: SortEndEvent) => void;
};

/** What a card's menu and title do. */
export type CardActions = {
    onOpen: (card: Card) => void;
    onMove: (card: Card, to: ColumnId) => void;
    onDuplicate: (card: Card) => void;
    onDelete: (card: Card) => void;
};
</script>

<script setup lang="ts">
import { CalendarIcon } from "@lucide/vue";
import { computed } from "vue";
import { Badge } from "#/atoms/badge";
import CardMenu from "#/blocks/project-02/components/card-menu.vue";
import { COLUMN_IDS, daysFromToday, formatDue, labelPalette, personOf } from "#/blocks/project-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";
import { Dnd } from "#/ui/dnd";
import { Tooltip } from "#/ui/tooltip";

// A card of the board: its labels, its title (a button that opens the card
// dialog), its due date and the people on it (their names in tooltips),
// and its actions menu. The whole card drags, from anywhere but its
// buttons: a press, or Space or Enter while it has the focus, then the
// arrows (slot by slot, and on into the next column). The board's columns
// scroll, so the card stays in place as a dimmed placeholder while a
// DragOverlay carries a copy above them (`:translate="false"`).
const props = defineProps<{
    card: Card;
    index: number;
    column: ColumnId;
    /** the element that says how to drag a card */
    hintId: string;
    sort: SortHandlers;
    actions: CardActions;
}>();

const due = computed(() => props.card.due);
const late = computed(() => due.value !== null && props.column !== "done" && daysFromToday(due.value) < 0);
const soon = computed(
    () => due.value !== null && props.column !== "done" && !late.value && daysFromToday(due.value) <= 1,
);
const people = computed(() => props.card.assignees.flatMap((id) => personOf(id) ?? []));
</script>

<template>
    <Dnd.Sortable
        :id="props.card.id"
        :index="props.index"
        :group="props.column"
        :accepts="COLUMN_IDS"
        :translate="false"
        :described-by="props.hintId"
        v-bind="props.sort"
    >
        <Dnd.Item
            role="listitem"
            :aria-label="props.card.title"
            :data-card="props.card.id"
            class="flex-col items-stretch gap-2 p-3"
        >
            <div class="flex items-start gap-2">
                <div class="flex min-w-0 flex-1 flex-wrap gap-1">
                    <Badge v-for="label in props.card.labels" :key="label" :class="labelPalette(label)">{{ label }}</Badge>
                </div>
                <CardMenu
                    :card="props.card"
                    :column="props.column"
                    @open="props.actions.onOpen(props.card)"
                    @move="(to: ColumnId) => props.actions.onMove(props.card, to)"
                    @duplicate="props.actions.onDuplicate(props.card)"
                    @delete="props.actions.onDelete(props.card)"
                />
            </div>
            <button
                type="button"
                :class="cn(foundation.focus(), 'rounded-sm text-start text-sm font-medium hover:underline')"
                @click="props.actions.onOpen(props.card)"
            >{{ props.card.title }}</button>
            <div class="flex min-h-6 items-center justify-between gap-2">
                <span
                    v-if="due"
                    :class="
                        cn(
                            'inline-flex items-center gap-1 text-xs',
                            late || soon ? 'palette-danger font-medium text-palette-accent' : 'text-palette-accent/85',
                        )
                    "
                >
                    <CalendarIcon aria-hidden="true" class="size-icon-xs" />{{
                        late ? `Overdue, ${formatDue(due)}` : `Due ${formatDue(due)}`
                    }}</span
                >
                <span v-else class="text-xs text-palette-accent/85">No due date</span>
                <div class="flex -space-x-1.5">
                    <Tooltip.Root v-for="person in people" :key="person.id">
                        <Tooltip.Trigger as="span" role="img" :aria-label="person.name">
                            <Avatar.Root class="size-6 ring-2 ring-palette-base">
                                <Avatar.Fallback class="text-xs">{{ person.initials }}</Avatar.Fallback>
                            </Avatar.Root>
                        </Tooltip.Trigger>
                        <Tooltip.Content>{{ person.name }}</Tooltip.Content>
                    </Tooltip.Root>
                </div>
            </div>
        </Dnd.Item>
    </Dnd.Sortable>
</template>
