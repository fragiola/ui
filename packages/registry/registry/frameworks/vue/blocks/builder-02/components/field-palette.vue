<script setup lang="ts">
import type { GridLayoutRef } from "@fragiola/grid-layout-vue";
import {
    CalendarIcon,
    ChevronDownIcon,
    CircleDotIcon,
    LetterTextIcon,
    type LucideIcon,
    MailIcon,
    SquareCheckIcon,
    TextIcon,
    ToggleRightIcon,
} from "@lucide/vue";
import { FIELD_KINDS, FIELD_ROWS, type FieldKind, KIND_ORDER } from "#/blocks/builder-02/data";
import { GridLayout } from "#/ui/grid-layout";
import { Kbd } from "#/ui/kbd";

const ICONS: Record<FieldKind, LucideIcon> = {
    shortText: TextIcon,
    email: MailIcon,
    longText: LetterTextIcon,
    dropdown: ChevronDownIcon,
    radios: CircleDotIcon,
    checkbox: SquareCheckIcon,
    switch: ToggleRightIcon,
    date: CalendarIcon,
};

// The kinds of field to add. Each is a drag source outside the canvas (it
// takes the canvas's `gridLayoutRef`): drag one to where it goes, click or
// tap it to add it at the end (`@append`), or focus it, press Enter, place
// it with the arrows and press Enter again.
const props = defineProps<{
    gridLayoutRef: GridLayoutRef;
    nextId: string;
    hintId: string;
}>();
const emit = defineEmits<{ append: [kind: FieldKind] }>();

// A click that ends a drag is not a click: it moved.
let pressed = { x: 0, y: 0 };
const press = (event: PointerEvent) => {
    pressed = { x: event.clientX, y: event.clientY };
};
const click = (event: MouseEvent, kind: FieldKind) => {
    const moved = Math.abs(event.clientX - pressed.x) + Math.abs(event.clientY - pressed.y);
    if (moved < 4) emit("append", kind);
};
</script>

<template>
    <aside :aria-labelledby="`${props.hintId}-title`" class="flex flex-col gap-3 p-4">
        <h2 :id="`${props.hintId}-title`" class="text-sm font-medium">Fields</h2>
        <ul class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
            <li v-for="kind in KIND_ORDER" :key="kind" class="min-w-0">
                <GridLayout.DragSource
                    :grid-layout-ref="props.gridLayoutRef"
                    :item-id="props.nextId"
                    :item="{ w: 1, h: FIELD_ROWS }"
                    :data="kind"
                    :aria-label="`${FIELD_KINDS[kind].title} field`"
                    :aria-describedby="props.hintId"
                    class="w-full"
                    @pointerdown="press"
                    @click="(event: MouseEvent) => click(event, kind)"
                >
                    <component :is="ICONS[kind]" aria-hidden="true" />
                    <span class="truncate">{{ FIELD_KINDS[kind].title }}</span>
                </GridLayout.DragSource>
            </li>
        </ul>
        <p :id="props.hintId" class="text-xs text-palette-accent/85">
            Click a field to add it at the end, or drag it into place. With the keyboard, press <Kbd>Enter</Kbd> on a field, move it with the arrows and press <Kbd>Enter</Kbd> again; on a card, <Kbd>Space</Kbd> grabs it to reorder.
        </p>
    </aside>
</template>
