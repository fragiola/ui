<script setup lang="ts">
import { type GridLayoutRef, useBreakpoint } from "@fragiola/grid-layout-vue";
import { ChartLineIcon, GaugeIcon, ListChecksIcon, type LucideIcon, StickyNoteIcon } from "@lucide/vue";
import { computed } from "vue";
import { MIN_SIZE, WIDGET_KINDS, WIDGETS, type WidgetKind } from "#/blocks/builder-01/data";
import { GridLayout } from "#/ui/grid-layout";
import { Kbd } from "#/ui/kbd";

const ICONS: Record<WidgetKind, LucideIcon> = {
    metric: GaugeIcon,
    chart: ChartLineIcon,
    tasks: ListChecksIcon,
    note: StickyNoteIcon,
};

// The widgets to bring in: each is a drag source outside the grid, so it
// takes the grid's `gridLayoutRef`. Drag one onto the canvas, or Tab to it
// and press Enter, place it with the arrows and press Enter again. A new
// widget is never wider than the grid's columns (one on a phone).
const props = defineProps<{
    gridLayoutRef: GridLayoutRef;
    nextId: (kind: WidgetKind) => string;
    hintId: string;
}>();

const breakpoint = useBreakpoint(props.gridLayoutRef);
const cols = computed(() => breakpoint.value?.cols ?? 12);
</script>

<template>
    <aside
        :aria-labelledby="`${props.hintId}-title`"
        class="flex shrink-0 flex-col gap-3 border-b border-palette-line p-4 @3xl:w-56 @3xl:border-e @3xl:border-b-0"
    >
        <h2 :id="`${props.hintId}-title`" class="text-sm font-medium">Widgets</h2>
        <ul class="grid grid-cols-2 gap-2 @3xl:grid-cols-1">
            <li v-for="kind in WIDGET_KINDS" :key="kind" class="min-w-0">
                <GridLayout.DragSource
                    :grid-layout-ref="props.gridLayoutRef"
                    :item-id="props.nextId(kind)"
                    :item="{
                        w: Math.min(WIDGETS[kind].w, cols),
                        h: WIDGETS[kind].h,
                        minW: Math.min(MIN_SIZE.minW, cols),
                        minH: MIN_SIZE.minH,
                    }"
                    :data="kind"
                    :aria-label="`${WIDGETS[kind].title} widget: ${WIDGETS[kind].description}`"
                    :aria-describedby="props.hintId"
                    class="w-full"
                >
                    <component :is="ICONS[kind]" aria-hidden="true" />
                    <span class="truncate">{{ WIDGETS[kind].title }}</span>
                </GridLayout.DragSource>
            </li>
        </ul>
        <p :id="props.hintId" class="text-xs text-palette-accent/85">
            Drag a widget onto the canvas, or focus it and press <Kbd>Enter</Kbd>, move it with the arrows and press <Kbd>Enter</Kbd> again. On a card, <Kbd>Space</Kbd> grabs it and <Kbd>Shift</Kbd> with the arrows resizes it.
        </p>
    </aside>
</template>
