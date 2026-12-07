<script setup lang="ts">
import { type DropDetails, type Layout, useGridLayoutEvents, useGridLayoutRef } from "@fragiola/grid-layout-vue";
import { ChartLine, Gauge, type LucideIcon, StickyNote, X } from "@lucide/vue";
import { ref, useTemplateRef } from "vue";
import { Clickable } from "#/components/atoms/clickable";
import { GridLayout } from "#/components/ui/grid-layout";

// A dashboard builder composed from the parts, for what Template.Simple does
// not do: a sidebar of widgets to drag in (drag sources outside the grid,
// through a `gridLayoutRef`), a remove button in each card's header, a
// corner handle only, and announcements in the app's own words. Drag a
// widget onto the grid — or Tab to it and press Enter, place it with the
// arrows and Enter again. The layout never holds what an item shows: the
// app keeps it, by id. Copy it and change what your app needs.

type Kind = "metric" | "chart" | "note";

const KINDS: Record<Kind, { title: string; icon: LucideIcon; w: number; h: number }> = {
    metric: { title: "Metric", icon: Gauge, w: 3, h: 2 },
    chart: { title: "Chart", icon: ChartLine, w: 6, h: 3 },
    note: { title: "Note", icon: StickyNote, w: 3, h: 3 },
};

const START: Layout = [
    { id: "metric-1", x: 0, y: 0, w: 3, h: 2 },
    { id: "chart-1", x: 3, y: 0, w: 6, h: 3 },
    { id: "note-1", x: 9, y: 0, w: 3, h: 3 },
];

const START_KINDS: Record<string, Kind> = {
    "metric-1": "metric",
    "chart-1": "chart",
    "note-1": "note",
};

const gridLayoutRef = useGridLayoutRef();
const grid = useTemplateRef<{ $el: HTMLElement }>("grid");
const kinds = ref(START_KINDS);
const message = ref("");
const nameOf = (id: string) => {
    const kind = kinds.value[id];
    return kind ? `${KINDS[kind].title} ${id.split("-")[1]}` : id;
};
// A new widget's id: its kind and the next number of that kind.
const nextId = (kind: Kind) => {
    const numbers = Object.keys(kinds.value)
        .filter((id) => kinds.value[id] === kind)
        .map((id) => Number(id.split("-")[1]));
    return `${kind}-${Math.max(0, ...numbers) + 1}`;
};
const add = ({ item, data }: DropDetails) => {
    kinds.value = { ...kinds.value, [item.id]: data as Kind };
};
const remove = (id: string) => {
    gridLayoutRef.current?.model.run("item.remove", { itemId: id });
    message.value = `${nameOf(id)} removed.`;
    const { [id]: _removed, ...rest } = kinds.value;
    kinds.value = rest;
    // The focus was on the removed card's button: move it to the first
    // card's handle, so the keyboard stays in the grid.
    requestAnimationFrame(() => grid.value?.$el.querySelector<HTMLElement>("[data-grid-layout-part=drag-handle]")?.focus());
};

// Says each step in the app's words: the grid tells it (grab, move,
// resize, drop, cancel), a live region reads it.
useGridLayoutEvents((event) => {
    const name = event.external ? `New ${KINDS[event.data as Kind]?.title ?? "widget"}` : nameOf(event.itemId);
    const { x, y, w, h } = event.item;
    const place = `column ${x + 1}, row ${y + 1}`;
    const size = `${w} columns by ${h} rows`;
    const keyboard = event.source === "keyboard";
    if (event.type === "grab") message.value = `${name} grabbed, at ${place}.`;
    if (event.type === "cancel" || event.type === "drop-cancel") message.value = `${name} put back.`;
    // A step that ends, or one the keyboard takes: never each frame of
    // a pointer's drag.
    const step = keyboard || event.type === "drop" || event.type === "drag-stop" || event.type === "resize-stop";
    if (event.refused && step && event.type !== "grab") message.value = `${name} cannot go there.`;
    if (event.refused || event.outside) return;
    if (event.type === "move" && keyboard) message.value = `${name}, ${place}.`;
    if (event.type === "resize" && keyboard) message.value = `${name}, ${size}.`;
    if (event.type === "drop" || event.type === "drag-stop") message.value = `${name} dropped at ${place}.`;
    if (event.type === "resize-stop") message.value = `${name} is ${size}.`;
}, gridLayoutRef);
</script>

<template>
    <div class="flex h-full gap-4 p-4">
        <aside aria-label="Widgets" class="flex w-40 shrink-0 flex-col gap-2">
            <p class="text-palette-accent/85">Drag a widget in</p>
            <GridLayout.DragSource
                v-for="(widget, kind) in KINDS"
                :key="kind"
                :grid-layout-ref="gridLayoutRef"
                :item-id="nextId(kind)"
                :item="{ w: widget.w, h: widget.h, minW: 2, minH: 2 }"
                :data="kind"
                :aria-label="`${widget.title} widget`"
            >
                <component :is="widget.icon" aria-hidden="true" />{{ widget.title }}
            </GridLayout.DragSource>
            <p role="status" class="text-xs text-palette-accent/85">{{ message }}</p>
        </aside>
        <GridLayout.Root
            ref="grid"
            :grid-layout-ref="gridLayoutRef"
            :default-layout="START"
            :row-height="56"
            aria-label="Your dashboard"
            class="min-h-full flex-1 self-start"
            @drop="add"
        >
            <GridLayout.Cells />
            <GridLayout.Items v-slot="{ item }">
                <GridLayout.Item :item-id="item.id" :aria-label="nameOf(item.id)">
                    <GridLayout.Header>
                        <GridLayout.DragHandle :aria-label="`Move ${nameOf(item.id)}`" />
                        <GridLayout.Title>{{ nameOf(item.id) }}</GridLayout.Title>
                        <Clickable.Button
                            variant="icon"
                            size="sm"
                            shape="square"
                            class="-me-2"
                            :aria-label="`Remove ${nameOf(item.id)}`"
                            @click="remove(item.id)"
                        >
                            <X aria-hidden="true" />
                        </Clickable.Button>
                    </GridLayout.Header>
                    <GridLayout.Content>
                        <div v-if="(kinds[item.id] ?? 'note') === 'metric'" class="flex flex-col gap-0.5">
                            <span class="text-2xl font-semibold tabular-nums">1,284</span>
                            <span class="text-palette-accent/85">Orders today</span>
                        </div>
                        <svg
                            v-else-if="(kinds[item.id] ?? 'note') === 'chart'"
                            viewBox="0 0 100 32"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            class="size-full min-h-8 fill-none stroke-palette-ring stroke-2"
                        >
                            <path vector-effect="non-scaling-stroke" d="M0 26 L14 20 L28 23 L42 12 L56 16 L70 8 L84 11 L100 4" />
                        </svg>
                        <p v-else class="text-palette-accent/85">Ship the report. Review the funnel.</p>
                    </GridLayout.Content>
                    <GridLayout.ResizeHandle side="bottom-end" />
                </GridLayout.Item>
            </GridLayout.Items>
            <GridLayout.Placeholder />
        </GridLayout.Root>
        <GridLayout.DragPreview :grid-layout-ref="gridLayoutRef" v-slot="{ state }">{{ KINDS[state.data as Kind]?.title }}</GridLayout.DragPreview>
    </div>
</template>
