<script setup lang="ts">
import { useGridLayoutEvents } from "@fragiola/grid-layout-vue";
import { WIDGETS, type WidgetKind } from "#/blocks/builder-01/data";

// Says each step of a drag in the dashboard's words: the grid tells it
// (grab, move, resize, drop, cancel), the block's status line reads it
// (`@message`). A keyboard step is said each time; a pointer's drag only
// when it ends. Mounted inside the grid's root; renders nothing.
const props = defineProps<{ nameOf: (id: string) => string }>();
const emit = defineEmits<{ message: [message: string] }>();

useGridLayoutEvents((event) => {
    const name = event.external
        ? `New ${WIDGETS[event.data as WidgetKind]?.title ?? "widget"}`
        : props.nameOf(event.itemId);
    const { x, y, w, h } = event.item;
    const place = `column ${x + 1}, row ${y + 1}`;
    const size = `${w} by ${h}`;
    const keyboard = event.source === "keyboard";
    if (event.type === "grab") {
        emit(
            "message",
            `${name} grabbed at ${place}. Arrows move it, Shift with the arrows resizes it, Enter drops it, Escape puts it back.`,
        );
        return;
    }
    if (event.type === "cancel" || event.type === "drop-cancel") {
        emit("message", `${name} put back.`);
        return;
    }
    const ends = event.type === "drop" || event.type === "drag-stop" || event.type === "resize-stop";
    if (event.refused) {
        if (keyboard || ends) emit("message", `${name} cannot go there.`);
        return;
    }
    if (event.outside) return;
    if (event.type === "move" && keyboard) emit("message", `${name}, ${place}.`);
    if (event.type === "resize" && keyboard) emit("message", `${name}, ${size}.`);
    if (event.type === "drop" || event.type === "drag-stop") emit("message", `${name} dropped at ${place}.`);
    if (event.type === "resize-stop") emit("message", `${name} is ${size}.`);
});
</script>

<template>
    <template v-if="false" />
</template>
