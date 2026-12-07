<script setup lang="ts">
import { PlusIcon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, nextTick, ref, useId, useTemplateRef } from "vue";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import KanbanCard, { type CardActions, type SortHandlers } from "#/blocks/project-02/components/kanban-card.vue";
import { type Card, COLUMN_IDS, type COLUMNS } from "#/blocks/project-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Dnd } from "#/ui/dnd";
import { Field } from "#/ui/field";

// A column of the board: its name, how many cards it holds (against its
// work-in-progress limit, danger past it), its cards in a list that
// scrolls, sorted and taking cards from every other column, and at its
// foot a way to add a card: a title typed in place (Enter adds it, Escape
// puts the button back). An empty column, or one the filters empty, keeps a
// drop area.
const props = defineProps<{
    column: (typeof COLUMNS)[number];
    /** the cards the filters let through */
    cards: readonly Card[];
    /** every card of the column */
    total: number;
    filtered: boolean;
    hintId: string;
    sort: SortHandlers;
    actions: CardActions;
}>();

const emit = defineEmits<{ add: [title: string] }>();

const headingId = useId();
const adding = ref(false);
const title = ref("");
const error = ref("");
const addButton = useTemplateRef<ComponentPublicInstance>("addButton");
const form = useTemplateRef<HTMLFormElement>("form");
const over = computed(() => props.column.limit !== undefined && props.total > props.column.limit);

// The title's input takes the focus as it appears (React's autoFocus).
async function open() {
    adding.value = true;
    await nextTick();
    form.value?.querySelector<HTMLInputElement>('[name="title"]')?.focus();
}

const close = () => {
    adding.value = false;
    title.value = "";
    error.value = "";
    requestAnimationFrame(() => (addButton.value?.$el as HTMLElement | undefined)?.focus());
};

function add(event: SubmitEvent) {
    event.preventDefault();
    if (!title.value.trim()) {
        error.value = "Give the card a title.";
        return;
    }
    emit("add", title.value.trim());
    title.value = "";
    error.value = "";
}
</script>

<template>
    <section
        :aria-labelledby="headingId"
        :class="
            cn(
                foundation.panel(),
                'flex min-h-0 w-[min(18rem,calc(100cqw-3rem))] shrink-0 snap-start flex-col gap-2 p-2 @5xl:w-auto @5xl:min-w-0 @5xl:flex-1',
            )
        "
    >
        <header class="flex items-center gap-2 px-1 pt-1">
            <h2 :id="headingId" class="text-sm font-semibold">{{ props.column.name }}</h2>
            <span class="text-sm text-palette-accent/85">{{
                props.filtered ? `${props.cards.length} of ${props.total}` : props.total
            }}</span>
            <Badge
                v-if="props.column.limit !== undefined"
                variant="outline"
                :class="cn('ms-auto', over && 'palette-danger')"
                :title="`Work in progress limit: ${props.column.limit}`"
                >{{ `${over ? "Over limit" : "Limit"} ${props.total}/${props.column.limit}` }}</Badge
            >
        </header>
        <Dnd.SortableGroup :group="props.column.id" :accepts="COLUMN_IDS">
            <Dnd.List role="list" :aria-labelledby="headingId" class="min-h-16 flex-1 overflow-y-auto rounded-lg p-1">
                <KanbanCard
                    v-for="(card, index) in props.cards"
                    :key="card.id"
                    :card="card"
                    :index="index"
                    :column="props.column.id"
                    :hint-id="props.hintId"
                    :sort="props.sort"
                    :actions="props.actions"
                />
            </Dnd.List>
        </Dnd.SortableGroup>
        <form
            v-if="adding"
            ref="form"
            :aria-label="`Add a card to ${props.column.name}`"
            class="flex flex-col gap-2 px-1"
            @submit="add"
            @keydown="
                (event: KeyboardEvent) => {
                    if (event.key === 'Escape') close();
                }
            "
        >
            <Field.Root :invalid="Boolean(error)">
                <Field.Label class="sr-only">Card title</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            name="title"
                            autocomplete="off"
                            placeholder="What needs doing?"
                            :value="title"
                            @update:value="
                                (value: string) => {
                                    title = value;
                                    error = '';
                                }
                            "
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Error v-if="error" match>{{ error }}</Field.Error>
            </Field.Root>
            <div class="flex gap-2">
                <Clickable.Button type="submit" size="sm" class="palette-neutral">Add card</Clickable.Button>
                <Clickable.Button variant="ghost" size="sm" @click="close">Cancel</Clickable.Button>
            </div>
        </form>
        <Clickable.Button v-else ref="addButton" variant="ghost" size="sm" class="justify-start" @click="open"
            ><PlusIcon aria-hidden="true" />Add a card</Clickable.Button
        >
    </section>
</template>
