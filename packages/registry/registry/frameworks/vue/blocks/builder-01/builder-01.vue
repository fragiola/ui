<script setup lang="ts">
import { type DropDetails, useGridLayoutRef } from "@fragiola/grid-layout-vue";
import { PencilIcon, RotateCcwIcon, XIcon } from "@lucide/vue";
import { computed, type HTMLAttributes, ref, shallowRef, useId, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import Announcer from "#/blocks/builder-01/components/announcer.vue";
import WidgetBody from "#/blocks/builder-01/components/widget-body.vue";
import WidgetCatalog from "#/blocks/builder-01/components/widget-catalog.vue";
import { BREAKPOINTS, COLUMNS, START_KINDS, START_LAYOUTS, WIDGETS, type WidgetKind } from "#/blocks/builder-01/data";
import { cn } from "#/lib/cn";
import { GridLayout } from "#/ui/grid-layout";
import { Toggle } from "#/ui/toggle";
import { Tooltip } from "#/ui/tooltip";

// Builder 01 — a dashboard the user assembles: a catalog of widgets to
// drag onto a Grid Layout canvas (or bring in from the keyboard), cards to
// move, resize and remove, an edit mode that shows the handles and a view
// mode that hides them, and a reset to the starting dashboard. The grid is
// twelve columns wide and one on a phone; narrower than 48rem (the block's
// own width) the catalog sits above it.
//
// The layout never holds what a card shows: the block keeps each card's
// kind by its id. Saving the layout is the app's (`@layout-change`).
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const gridLayoutRef = useGridLayoutRef();
const grid = useTemplateRef<{ $el: HTMLElement }>("grid");
const hintId = useId();
const titleId = useId();
// Replaced, never mutated (as React's state).
const kinds = shallowRef<Record<string, WidgetKind>>(START_KINDS);
const editing = ref(true);
const message = ref("");

const numberOf = (id: string) => Number(id.split("-")[1] ?? 1);
const nameOf = (id: string) => {
    const kind = kinds.value[id];
    return kind ? `${WIDGETS[kind].title} ${numberOf(id)}` : id;
};
// A new widget's id: its kind and the next number of that kind.
const nextId = (kind: WidgetKind) => {
    const numbers = Object.keys(kinds.value)
        .filter((id) => kinds.value[id] === kind)
        .map(numberOf);
    return `${kind}-${Math.max(0, ...numbers) + 1}`;
};
const add = ({ item, data }: DropDetails) => {
    kinds.value = { ...kinds.value, [item.id]: data as WidgetKind };
};
const remove = (id: string) => {
    gridLayoutRef.current?.model.run("item.remove", { itemId: id });
    message.value = `${nameOf(id)} removed.`;
    const { [id]: _removed, ...rest } = kinds.value;
    kinds.value = rest;
    // The focus was on the removed card's button: it goes to the first
    // card's handle, so the keyboard stays in the grid.
    requestAnimationFrame(() => {
        const element = grid.value?.$el;
        const handle = element?.querySelector<HTMLElement>("[data-grid-layout-part=drag-handle]");
        // No card left: back to the first drag source.
        const source = element?.ownerDocument.querySelector<HTMLElement>("[data-slot=grid-layout-drag-source]");
        (handle ?? source)?.focus();
    });
};
const reset = () => {
    gridLayoutRef.current?.model.run("layouts.set", { layouts: START_LAYOUTS });
    kinds.value = START_KINDS;
    message.value = "The dashboard is back to its starting widgets.";
};
const toggleEditing = (next: boolean) => {
    editing.value = next;
    message.value = next ? "Edit mode: drag, size and remove widgets." : "View mode: the layout is locked.";
};
const empty = computed(() => Object.keys(kinds.value).length === 0);
const setMessage = (next: string) => {
    message.value = next;
};
</script>

<template>
    <div
        :class="
            cn(
                'palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast',
                props.class,
            )
        "
    >
        <header class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
            <div class="flex min-w-0 flex-1 flex-col">
                <Text.Heading :id="titleId" class="text-lg">Dashboard builder</Text.Heading>
                <p role="status" class="min-h-5 text-sm text-palette-accent/85">{{ message }}</p>
            </div>
            <div class="flex items-center gap-2">
                <Toggle variant="outline" size="sm" :pressed="editing" @update:pressed="toggleEditing">
                    <PencilIcon aria-hidden="true" />Edit layout</Toggle
                >
                <Clickable.Button variant="outline" size="sm" @click="reset">
                    <RotateCcwIcon aria-hidden="true" />Reset</Clickable.Button
                >
            </div>
        </header>
        <div class="flex min-h-0 flex-1 flex-col overflow-auto @3xl:flex-row @3xl:overflow-hidden">
            <WidgetCatalog v-if="editing" :grid-layout-ref="gridLayoutRef" :next-id="nextId" :hint-id="hintId" />
            <section
                :aria-labelledby="titleId"
                class="flex min-w-0 flex-1 flex-col gap-2 p-2 @3xl:min-h-0 @3xl:overflow-auto"
            >
                <p v-if="empty" class="px-2 pt-2 text-sm text-palette-accent/85">
                    No widgets yet.
                    {{ editing ? "Bring one in from the catalog, or reset the dashboard." : "Turn on Edit layout to add some." }}
                </p>
                <GridLayout.Root
                    ref="grid"
                    :grid-layout-ref="gridLayoutRef"
                    :default-layouts="START_LAYOUTS"
                    :breakpoints="BREAKPOINTS"
                    :cols="COLUMNS"
                    :row-height="64"
                    :draggable="editing"
                    :resizable="editing"
                    aria-label="Dashboard canvas"
                    class="min-h-40 flex-1"
                    @drop="add"
                >
                    <Announcer :name-of="nameOf" @message="setMessage" />
                    <GridLayout.Cells />
                    <GridLayout.Items v-slot="{ item }">
                        <GridLayout.Item :item-id="item.id" :aria-label="nameOf(item.id)">
                            <GridLayout.Header>
                                <GridLayout.DragHandle
                                    v-if="editing"
                                    :aria-label="`Move ${nameOf(item.id)}`"
                                    :aria-describedby="hintId"
                                />
                                <GridLayout.Title>{{ nameOf(item.id) }}</GridLayout.Title>
                                <Tooltip.Root v-if="editing">
                                    <Tooltip.Trigger
                                        :as="Clickable.Button"
                                        variant="icon"
                                        size="sm"
                                        shape="square"
                                        class="-me-2"
                                        :aria-label="`Remove ${nameOf(item.id)}`"
                                        @click="remove(item.id)"
                                    >
                                        <XIcon aria-hidden="true" />
                                    </Tooltip.Trigger>
                                    <Tooltip.Content>Remove</Tooltip.Content>
                                </Tooltip.Root>
                            </GridLayout.Header>
                            <GridLayout.Content>
                                <WidgetBody :kind="kinds[item.id] ?? 'note'" :index="numberOf(item.id)" />
                            </GridLayout.Content>
                            <GridLayout.ResizeHandle v-if="editing" side="bottom-end" />
                        </GridLayout.Item>
                    </GridLayout.Items>
                    <GridLayout.Placeholder />
                </GridLayout.Root>
            </section>
        </div>
        <GridLayout.DragPreview :grid-layout-ref="gridLayoutRef" v-slot="{ state }">{{
            WIDGETS[state.data as WidgetKind]?.title
        }}</GridLayout.DragPreview>
    </div>
</template>
