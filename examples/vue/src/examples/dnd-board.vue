<script setup lang="ts">
import { moveBetween, type SortEndEvent } from "@fragiola/dnd-vue/sortable";
import { ref } from "vue";
import { Dnd } from "#/components/ui/dnd";

// A board with a drag handle and an overlay, composed from the parts: two
// lists, each a SortableGroup that takes the other's cards, inside a column
// that scrolls (and so clips). A card drags only from its grip. Because the
// columns clip, the cards keep `:translate="false"`: while you drag, the
// card stays in its list as a dimmed placeholder, shifted to where it would
// land, and a DragOverlay shows a lifted copy under the pointer, above every
// column. From the keyboard, Tab to a grip: Space or Enter grabs, the
// arrows move it slot by slot and on into the other list, Space or Enter
// drops and Escape puts it back.
type Board = Record<"todo" | "done", string[]>;

const COLUMNS = [
    { id: "todo", name: "To do" },
    { id: "done", name: "Done" },
] as const;

const START: Board = {
    todo: ["Plan the sprint", "Fix the login bug", "Update the docs"],
    done: ["Ship the beta", "Hire a designer"],
};

const GROUPS = COLUMNS.map((column) => column.id);

const board = ref(START);
const onSortEnd = (event: SortEndEvent) => {
    board.value = moveBetween(board.value, event) as Board;
};
</script>

<template>
    <div class="grid w-full max-w-xl grid-cols-2 gap-3">
        <section v-for="column in COLUMNS" :key="column.id" :aria-label="column.name" class="flex min-w-0 flex-col gap-2">
            <h3 class="text-sm font-medium">
                {{ column.name }} <span class="font-normal text-palette-accent/85">{{ board[column.id].length }}</span>
            </h3>
            <Dnd.SortableGroup :group="column.id" :accepts="GROUPS">
                <Dnd.List role="list" class="max-h-56 overflow-auto rounded-lg p-1">
                    <Dnd.Sortable
                        v-for="(title, index) in board[column.id]"
                        :id="title"
                        :key="title"
                        :index="index"
                        :group="column.id"
                        :accepts="GROUPS"
                        :translate="false"
                        @sort-end="onSortEnd"
                    >
                        <Dnd.Item role="listitem" :aria-label="title">
                            <Dnd.DragHandle :aria-label="`Move ${title}`" />
                            <span class="min-w-0 flex-1 truncate">{{ title }}</span>
                        </Dnd.Item>
                    </Dnd.Sortable>
                </Dnd.List>
            </Dnd.SortableGroup>
        </section>
        <Dnd.DragOverlay v-slot="{ operation }">{{ String(operation.source.id) }}</Dnd.DragOverlay>
    </div>
</template>
