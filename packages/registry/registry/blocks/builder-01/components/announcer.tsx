"use client";

import { useGridLayoutEvents } from "@fragiola/grid-layout-react";
import { WIDGETS, type WidgetKind } from "#/blocks/builder-01/data";

// Says each step of a drag in the dashboard's words: the grid tells it
// (grab, move, resize, drop, cancel), the block's status line reads it.
// A keyboard step is said each time; a pointer's drag only when it ends.
// Mounted inside the grid's root.
export function Announcer({
    nameOf,
    onMessage,
}: {
    nameOf: (id: string) => string;
    onMessage: (message: string) => void;
}) {
    useGridLayoutEvents((event) => {
        const name = event.external
            ? `New ${WIDGETS[event.data as WidgetKind]?.title ?? "widget"}`
            : nameOf(event.itemId);
        const { x, y, w, h } = event.item;
        const place = `column ${x + 1}, row ${y + 1}`;
        const size = `${w} by ${h}`;
        const keyboard = event.source === "keyboard";
        if (event.type === "grab") {
            onMessage(
                `${name} grabbed at ${place}. Arrows move it, Shift with the arrows resizes it, Enter drops it, Escape puts it back.`,
            );
            return;
        }
        if (event.type === "cancel" || event.type === "drop-cancel") {
            onMessage(`${name} put back.`);
            return;
        }
        const ends =
            event.type === "drop" ||
            event.type === "drag-stop" ||
            event.type === "resize-stop";
        if (event.refused) {
            if (keyboard || ends) onMessage(`${name} cannot go there.`);
            return;
        }
        if (event.outside) return;
        if (event.type === "move" && keyboard) onMessage(`${name}, ${place}.`);
        if (event.type === "resize" && keyboard) onMessage(`${name}, ${size}.`);
        if (event.type === "drop" || event.type === "drag-stop")
            onMessage(`${name} dropped at ${place}.`);
        if (event.type === "resize-stop") onMessage(`${name} is ${size}.`);
    });
    return null;
}
