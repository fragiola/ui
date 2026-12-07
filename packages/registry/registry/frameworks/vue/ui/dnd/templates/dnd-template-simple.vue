<script setup lang="ts" generic="T">
import {
    arrayMove,
    type SortableGroupOptions,
    type SortEndEvent,
} from "@fragiola/dnd-vue/sortable";
import { type HTMLAttributes, useId } from "vue";
import { cn } from "#/lib/cn";
import { DragHandle, Item, List, Sortable, SortableGroup } from "../parts";

// Dnd.Template.Simple — a sortable list in one line, so a page does not
// assemble the parts every time:
//
//   <Dnd.Template.Simple
//       :items="tasks"
//       :item-key="(task) => task.id"
//       :item-label="(task) => task.title"
//       @reorder="tasks = $event"
//   />
//
// A List marked as its group's container, then each item as a Sortable Item
// — a drag handle at its inline start, then the content the default slot
// gives (`#default="{ item }"`; its label without it). Sorted by pointer,
// touch and the keyboard (on the handle: Space or Enter grabs, the arrows
// move it slot by slot, Space or Enter drops, Escape cancels); the
// neighbours glide aside. It is assembled from the `Dnd.*` parts and nothing
// else: a list that outgrows it (several lists, an overlay, actions in a
// row) copies this file and edits the parts. Other templates are examples to
// copy, never registry code.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density.
// 3. One class, going to the main piece (the List): the palette channel.
//
// Forbidden: itemProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 7, as React's: items, the `reorder` event
// (React's onReorder: the new order), the default slot (an item's content),
// itemKey (an item's id), itemLabel (an item's name), handle (drag from a
// grip, or from the whole row) and class. The group's own options — group,
// strategy, scope, space, disabled, accepts, data — are behaviour, forwarded
// (the items get the same group, strategy, scope, space and disabled), not
// template configuration; any other attribute (`aria-label`) falls through
// to the List. It sorts within its one list: a move from or into another
// group is left alone (compose the parts for a board).
//
// Names: each item is named by its label (its key without `itemLabel`), its
// handle "Move <label>". The words announced while sorting stay the app's
// (the package's contract): listen with useDragMonitor.

type Key = string | number;

const props = withDefaults(
    defineProps<{
        /** The list, in its order. */
        items: readonly T[];
        /** An item's id (default: the item itself when it is a string or a number, else its `id`). */
        itemKey?: (item: T) => Key;
        /** An item's name: its accessible name and its handle's (default: its key). */
        itemLabel?: (item: T) => string;
        /** Whether an item drags from a grip at its start (default) or from anywhere on it. */
        handle?: boolean;
        class?: HTMLAttributes["class"];
        /** The list's group name (default: one of its own): the group's, forwarded. */
        group?: string;
        strategy?: SortableGroupOptions["strategy"];
        scope?: SortableGroupOptions["scope"];
        space?: SortableGroupOptions["space"];
        disabled?: boolean;
    }>(),
    {
        handle: true,
        disabled: undefined,
    },
);

const emit = defineEmits<{
    /** The list in its new order, after a drop that moved an item. */
    reorder: [items: T[]];
}>();

defineSlots<{
    /** What an item shows, after its handle (default: its label). */
    default?: (scope: { item: T }) => unknown;
}>();

function keyOf(item: unknown): Key {
    if (typeof item === "string" || typeof item === "number") return item;
    return (item as { id: Key }).id;
}

const own = useId();
const name = () => props.group ?? own;
const keyFor = (item: T) => (props.itemKey ? props.itemKey(item) : keyOf(item));
const labelOf = (item: T) => props.itemLabel?.(item) ?? String(keyFor(item));

function onSortEnd(event: SortEndEvent) {
    if (
        event.canceled ||
        event.from.group !== name() ||
        event.to.group !== name() ||
        event.from.index === event.to.index
    ) {
        return;
    }
    emit("reorder", arrayMove(props.items, event.from.index, event.to.index));
}
</script>

<template>
    <SortableGroup
        :group="name()"
        :strategy="props.strategy"
        :scope="props.scope"
        :space="props.space"
        :disabled="props.disabled"
    >
        <List role="list" :class="cn(props.class)">
            <Sortable
                v-for="(item, index) in props.items"
                :id="keyFor(item)"
                :key="keyFor(item)"
                :index="index"
                :group="name()"
                :strategy="props.strategy"
                :scope="props.scope"
                :space="props.space"
                :disabled="props.disabled"
                @sort-end="onSortEnd"
            >
                <Item role="listitem" :aria-label="labelOf(item)">
                    <DragHandle v-if="props.handle" :aria-label="`Move ${labelOf(item)}`" />
                    <slot :item="item">{{ labelOf(item) }}</slot>
                </Item>
            </Sortable>
        </List>
    </SortableGroup>
</template>
