<script setup lang="ts">
import { type DropDetails, type GridLayoutRef, type Layout, useGridLayoutEvents } from "@fragiola/grid-layout-vue";
import { SlidersHorizontalIcon, XIcon } from "@lucide/vue";
import { defineComponent } from "vue";
import { Clickable } from "#/atoms/clickable";
import { FIELD_KINDS, FIELD_ROWS, type FieldKind, type FormField } from "#/blocks/builder-02/data";
import { GridLayout } from "#/ui/grid-layout";
import { Toggle } from "#/ui/toggle";
import { Tooltip } from "#/ui/tooltip";

// The form's fields, top to bottom, as cards on a one-column Grid Layout:
// vertical compaction closes every gap, so a card dragged above another
// takes its place and the rest move down. Reorder by dragging a card's
// handle, or focus it, press Space, move it with the up and down arrows
// and press Enter. The layout is the block's (`v-model:layout`), so the
// order survives a change of layout between phone and desktop.
const props = defineProps<{
    gridLayoutRef: GridLayoutRef;
    layout: Layout;
    fields: Record<string, FormField>;
    selectedId: string | undefined;
    hintId: string;
}>();
const emit = defineEmits<{
    "update:layout": [layout: Layout];
    select: [id: string | undefined];
    remove: [id: string];
    drop: [drop: DropDetails];
    message: [message: string];
}>();

const labelOf = (id: string) => props.fields[id]?.label || "Untitled field";

function summary(field: FormField): string {
    const parts = [FIELD_KINDS[field.kind].title];
    if (field.required) parts.push("required");
    if (FIELD_KINDS[field.kind].options)
        parts.push(`${field.options.length} option${field.options.length === 1 ? "" : "s"}`);
    return parts.join(" · ");
}

// Says each step of a reorder in the form's words: a field's place is its
// position in the form, not a cell. Mounted inside the grid's root;
// renders nothing.
const Announcer = defineComponent({
    setup() {
        useGridLayoutEvents((event) => {
            const name = event.external
                ? `New ${FIELD_KINDS[event.data as FieldKind]?.title ?? "field"}`
                : props.fields[event.itemId]?.label || "Field";
            const position = `position ${Math.floor(event.item.y / FIELD_ROWS) + 1} of ${event.layout.length}`;
            const keyboard = event.source === "keyboard";
            if (event.type === "grab")
                emit("message", `${name} grabbed, ${position}. Up and down move it, Enter drops it, Escape puts it back.`);
            else if (event.type === "cancel" || event.type === "drop-cancel") emit("message", `${name} put back.`);
            else if (event.type === "move" && keyboard && !event.refused) emit("message", `${name}, ${position}.`);
            else if ((event.type === "drop" || event.type === "drag-stop") && !event.refused && !event.outside)
                emit("message", `${name} dropped at ${position}.`);
        });
        return () => null;
    },
});
</script>

<template>
    <section aria-label="Form canvas" class="flex flex-col gap-2 p-2">
        <p v-if="props.layout.length === 0" class="px-2 pt-2 text-sm text-palette-accent/85">The form has no fields. Add one from the palette.</p>
        <GridLayout.Root
            :grid-layout-ref="props.gridLayoutRef"
            :layout="props.layout"
            :cols="1"
            :row-height="40"
            :resizable="false"
            aria-label="Fields, in the form's order"
            class="min-h-32"
            @update:layout="(layout: Layout) => emit('update:layout', layout)"
            @drop="(drop: DropDetails) => emit('drop', drop)"
        >
            <Announcer />
            <GridLayout.Items v-slot="{ item }">
                <GridLayout.Item :item-id="item.id" :aria-label="labelOf(item.id)">
                    <GridLayout.Header>
                        <GridLayout.DragHandle :aria-label="`Move ${labelOf(item.id)}`" :aria-describedby="props.hintId" />
                        <GridLayout.Title
                            >{{ labelOf(item.id) }}<span v-if="props.fields[item.id]?.required" aria-hidden="true"> *</span></GridLayout.Title
                        >
                        <Tooltip.Root>
                            <Tooltip.Trigger
                                :as="Toggle"
                                size="sm"
                                shape="square"
                                :aria-label="`Edit ${labelOf(item.id)}`"
                                :pressed="props.selectedId === item.id"
                                @update:pressed="(pressed: boolean) => emit('select', pressed ? item.id : undefined)"
                            >
                                <SlidersHorizontalIcon aria-hidden="true" />
                            </Tooltip.Trigger>
                            <Tooltip.Content>Edit</Tooltip.Content>
                        </Tooltip.Root>
                        <Tooltip.Root>
                            <Tooltip.Trigger
                                :as="Clickable.Button"
                                variant="icon"
                                size="sm"
                                shape="square"
                                class="-me-2"
                                :aria-label="`Remove ${labelOf(item.id)}`"
                                @click="emit('remove', item.id)"
                            >
                                <XIcon aria-hidden="true" />
                            </Tooltip.Trigger>
                            <Tooltip.Content>Remove</Tooltip.Content>
                        </Tooltip.Root>
                    </GridLayout.Header>
                    <GridLayout.Content class="text-sm text-palette-accent/85">{{
                        props.fields[item.id] ? summary(props.fields[item.id] as FormField) : ""
                    }}</GridLayout.Content>
                </GridLayout.Item>
            </GridLayout.Items>
            <GridLayout.Placeholder />
        </GridLayout.Root>
    </section>
</template>
