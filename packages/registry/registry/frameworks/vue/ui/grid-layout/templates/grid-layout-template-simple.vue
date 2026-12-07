<script setup lang="ts">
import { type LayoutItem, RESIZE_SIDES, type ResizeSide } from "@fragiola/grid-layout-vue";
import Cells from "../grid-layout-cells.vue";
import Content from "../grid-layout-content.vue";
import DragHandle from "../grid-layout-drag-handle.vue";
import DragPreview from "../grid-layout-drag-preview.vue";
import Header from "../grid-layout-header.vue";
import Item from "../grid-layout-item.vue";
import Placeholder from "../grid-layout-placeholder.vue";
import ResizeHandle from "../grid-layout-resize-handle.vue";
import Root from "../grid-layout-root.vue";
import Title from "../grid-layout-title.vue";
import { Items } from "../parts";

// GridLayout.Template.Simple — a draggable, resizable dashboard in one line,
// so a page does not assemble the grid's parts every time:
//
//   <GridLayout.Template.Simple :default-layout="layout" :row-height="64" :item-title="(item) => widgets[item.id].title">
//       <template #default="{ item }"><Widget :id="item.id" /></template>
//   </GridLayout.Template.Simple>
//
// The grid's background, then each item of the layout as a card — a header
// with its drag handle and its title, the content the default slot gives, a
// resize handle on each side and corner — then the placeholder and the
// preview of an item brought in from outside. It is assembled from the
// `GridLayout.*` parts and nothing else: a dashboard that outgrows it
// copies this file and edits the parts. Other templates are examples to
// copy, never registry code.
//
// The template rules (the same as React's): no style of its own, no
// appearance props, one `class` going to the Root (the palette channel).
// Props: the default slot `{ item }` (React's children function),
// `item-title`, `resize-handles` and `class`. Root's own props — layout,
// default-layout, layouts, breakpoints, cols, row-height, gap, compactor,
// prevent-collision, constraints, draggable, resizable, grid-layout-ref,
// v-model:layout, @drop… — are behaviour and fall through to it.
//
// Names: each item is named by its title (its id without `item-title`), its
// handle "Move <title>"; a static item has no handle. An item brought in
// from a drag source shows the source's `data` in the preview when it is a
// string, its new id otherwise.
const props = withDefaults(
    defineProps<{
        /** An item's name: its header's text and its accessible name (default: its id). */
        itemTitle?: (item: LayoutItem) => string;
        /** The sides and corners an item is resized from (default: all eight). */
        resizeHandles?: readonly ResizeSide[];
    }>(),
    { resizeHandles: () => RESIZE_SIDES },
);

defineSlots<{
    /** What an item shows, under its header. */
    default?: (scope: { item: LayoutItem }) => unknown;
}>();

const nameOf = (item: LayoutItem) => props.itemTitle?.(item) ?? item.id;
</script>

<template>
    <Root>
        <Cells />
        <Items v-slot="{ item }">
            <Item :item-id="item.id" :aria-label="nameOf(item)">
                <Header>
                    <DragHandle v-if="!item.static" :aria-label="`Move ${nameOf(item)}`" />
                    <Title>{{ nameOf(item) }}</Title>
                </Header>
                <Content><slot :item="item" /></Content>
                <ResizeHandle v-for="side in props.resizeHandles" :key="side" :side="side" />
            </Item>
        </Items>
        <Placeholder />
        <DragPreview v-slot="{ state }">{{ typeof state.data === "string" ? state.data : state.itemId }}</DragPreview>
    </Root>
</template>
