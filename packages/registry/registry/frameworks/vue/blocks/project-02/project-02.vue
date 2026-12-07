<script setup lang="ts">
import type { SortEndEvent, SortEvent } from "@fragiola/dnd-vue/sortable";
import { CircleCheckIcon, Trash2Icon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    type HTMLAttributes,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
} from "vue";
import { Text } from "#/atoms/text";
import BoardColumn from "#/blocks/project-02/components/board-column.vue";
import BoardFilters from "#/blocks/project-02/components/board-filters.vue";
import CardDialog from "#/blocks/project-02/components/card-dialog.vue";
import type { CardActions, SortHandlers } from "#/blocks/project-02/components/kanban-card.vue";
import {
    type Board,
    type Card,
    COLUMNS,
    type ColumnId,
    columnName,
    daysFromToday,
    findCard,
    matches,
    moveCard,
    NO_FILTERS,
    newCard,
    newCardId,
    START,
} from "#/blocks/project-02/data";
import { cn } from "#/lib/cn";
import { Dnd } from "#/ui/dnd";
import { Toast, type ToastData } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// Project 02 — a sprint's Kanban board on DnD: four columns (Backlog, In
// progress, Review, Done), each with its count and, where the team keeps
// one, its work-in-progress limit (danger past it). Cards sort within a
// column and move across columns by pointer and keyboard (Space or Enter
// picks a card up, the arrows move it slot by slot and on into the next
// column, Space or Enter drops it, Escape puts it back), and every step is
// said in the status line. A card shows its labels, its title, its due date
// and its people; its menu moves it, duplicates it or deletes it (with an
// undo), and its title opens a dialog to edit it. A search and the people
// filter the cards, and a column's foot adds one in place. Narrower than
// 64rem (the block's own width) the columns scroll sideways inside the
// board, one column at a time on a phone.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

// The toasts' queue, given to the Provider below: the block's own logic
// adds to it (React's useToastManager, read inside the Provider).
const toasts = Toast.createToastManager<ToastData>();

const where = (column: ColumnId, index: number, count: number) => `${columnName(column)}, ${index + 1} of ${count}`;

const hintId = useId();
const title = useTemplateRef<ComponentPublicInstance>("title");
const root = useTemplateRef<HTMLDivElement>("root");
// Replaced, never mutated (as React's state).
const board = shallowRef<Board>(START);
const filters = shallowRef(NO_FILTERS);
const message = ref("");
// The dialog: the card edited, kept while it closes.
const editing = shallowRef<Card | null>(null);
const dialogOpen = ref(false);

const filtered = computed(() => filters.value.query.trim() !== "" || filters.value.people.length > 0);
const shown = (column: ColumnId) => board.value[column].filter((card) => matches(card, filters.value));
const all = computed(() => COLUMNS.flatMap((column) => board.value[column.id]));
const late = computed(
    () =>
        COLUMNS.filter((column) => column.id !== "done")
            .flatMap((column) => board.value[column.id])
            .filter((card) => card.due && daysFromToday(card.due) < 0).length,
);

const titleOf = (id: string | number) => findCard(board.value, String(id))?.card?.title ?? String(id);

// The focus follows a card the keyboard or a menu moved: its element is
// a new one in its new column.
const focusCard = (id: string) =>
    requestAnimationFrame(() => root.value?.querySelector<HTMLElement>(`[data-card="${id}"]`)?.focus());

const notify = (heading: string, description: string, undo?: Board) =>
    toasts.add({
        title: heading,
        description,
        data: undo
            ? {
                  icon: Trash2Icon,
                  action: {
                      label: "Undo",
                      onClick: () => {
                          board.value = undo;
                          message.value = "The card is back.";
                      },
                  },
              }
            : { icon: CircleCheckIcon, palette: "palette-green" },
    });

const sort: SortHandlers = {
    onSortStart: (event: SortEvent<"sort-start">) => {
        if (event.input !== "keyboard") return;
        const { group, index } = event.from;
        message.value = `${titleOf(event.id)} picked up: ${where(group as ColumnId, index, shown(group as ColumnId).length)}. The arrows move it, Space or Enter drops it, Escape puts it back.`;
    },
    onSortOver: (event: SortEvent<"sort-over">) => {
        if (event.input !== "keyboard") return;
        const column = event.to.group as ColumnId;
        const count = shown(column).length + (column === event.from.group ? 0 : 1);
        message.value = `${titleOf(event.id)}: ${where(column, event.to.index, count)}.`;
    },
    onSortEnd: (event: SortEndEvent) => {
        const id = String(event.id);
        const name = titleOf(id);
        if (event.canceled) {
            message.value = `${name} put back.`;
            return;
        }
        const column = event.to.group as ColumnId;
        const moved = event.from.group !== column || event.from.index !== event.to.index;
        if (!moved) {
            message.value = `${name} dropped where it was.`;
            return;
        }
        board.value = moveCard(board.value, id, column, event.to.index, shown(column));
        message.value =
            event.from.group === column
                ? `${name} moved to place ${event.to.index + 1} in ${columnName(column)}.`
                : `${name} moved to ${columnName(column)}.`;
        if (event.input === "keyboard") focusCard(id);
    },
};

const actions: CardActions = {
    onOpen: (card) => {
        editing.value = card;
        dialogOpen.value = true;
    },
    onMove: (card, to) => {
        board.value = moveCard(board.value, card.id, to, Infinity, []);
        message.value = `${card.title} moved to ${columnName(to)}.`;
        focusCard(card.id);
    },
    onDuplicate: (card) => {
        const copy = {
            ...card,
            id: newCardId(),
            title: `${card.title} (copy)`,
        };
        const now = board.value;
        const from = findCard(now, card.id);
        if (from) {
            const cards = [...now[from.column]];
            cards.splice(from.index + 1, 0, copy);
            board.value = { ...now, [from.column]: cards };
        }
        message.value = `${card.title} duplicated.`;
        focusCard(copy.id);
    },
    onDelete: (card) => {
        const before = board.value;
        const from = findCard(before, card.id);
        if (from) {
            board.value = {
                ...before,
                [from.column]: before[from.column].filter((each) => each.id !== card.id),
            };
        }
        message.value = `${card.title} deleted.`;
        notify("Card deleted", `${card.title} left the board.`, before);
        // What opened the menu is gone: the focus goes to the title.
        requestAnimationFrame(() => (title.value?.$el as HTMLElement | undefined)?.focus());
    },
};

function add(column: (typeof COLUMNS)[number], text: string) {
    const card = newCard(text);
    board.value = { ...board.value, [column.id]: [...board.value[column.id], card] };
    message.value = `${text} added to ${column.name}.`;
}

function save(card: Card) {
    const now = board.value;
    const from = findCard(now, card.id);
    if (from) {
        board.value = {
            ...now,
            [from.column]: now[from.column].map((each) => (each.id === card.id ? card : each)),
        };
    }
    dialogOpen.value = false;
    message.value = `${card.title} saved.`;
    notify("Card saved", `${card.title} was updated.`);
}
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <Tooltip.Provider>
            <div
                ref="root"
                :class="
                    cn(
                        'palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6',
                        props.class,
                    )
                "
            >
                <header class="flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
                    <div class="flex flex-col gap-1">
                        <Text.Heading ref="title" :tabindex="-1" class="outline-none">Sprint 14</Text.Heading>
                        <p class="text-sm text-palette-accent/85">{{
                            `Mobile app, ${all.length} cards${late > 0 ? `, ${late} overdue` : ""}.`
                        }}</p>
                    </div>
                    <BoardFilters :filters="filters" @change="(next) => (filters = next)" />
                </header>
                <p :id="hintId" class="sr-only">
                    Space or Enter picks a card up, the arrows move it through the columns, Space or Enter drops it,
                    Escape puts it back.
                </p>
                <div class="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto @5xl:snap-none">
                    <BoardColumn
                        v-for="column in COLUMNS"
                        :key="column.id"
                        :column="column"
                        :cards="shown(column.id)"
                        :total="board[column.id].length"
                        :filtered="filtered"
                        :hint-id="hintId"
                        :sort="sort"
                        :actions="actions"
                        @add="(text: string) => add(column, text)"
                    />
                </div>
                <p role="status" class="min-h-5 text-sm text-palette-accent/85">{{ message }}</p>
                <Dnd.DragOverlay v-slot="{ operation }">{{ titleOf(operation.source.id) }}</Dnd.DragOverlay>
                <CardDialog
                    :open="dialogOpen"
                    :card="editing"
                    @open-change="(open: boolean) => (dialogOpen = open)"
                    @save="save"
                />
            </div>
        </Tooltip.Provider>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
