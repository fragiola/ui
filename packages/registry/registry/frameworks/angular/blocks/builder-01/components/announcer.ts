import { Component, input, output } from "@angular/core";
import { injectGridLayoutEvents } from "@fragiola/grid-layout-angular";
import { WIDGETS, type WidgetKind } from "#/blocks/builder-01/data";

// Says each step of a drag in the dashboard's words: the grid tells it
// (grab, move, resize, drop, cancel), the block's status line reads it
// (`(message)`). A keyboard step is said each time; a pointer's drag only
// when it ends. Mounted inside the grid's root (`<span fuiAnnouncer>`, a
// `contents` host); renders nothing.
@Component({
    selector: "[fuiAnnouncer]",
    host: { class: "contents" },
    template: "",
})
export class Announcer {
    readonly nameOf = input.required<(id: string) => string>();
    /** What to say (React's `onMessage`). */
    readonly message = output<string>();

    constructor() {
        injectGridLayoutEvents((event) => {
            const say = (text: string) => this.message.emit(text);
            const name = event.external
                ? `New ${WIDGETS[event.data as WidgetKind]?.title ?? "widget"}`
                : this.nameOf()(event.itemId);
            const { x, y, w, h } = event.item;
            const place = `column ${x + 1}, row ${y + 1}`;
            const size = `${w} by ${h}`;
            const keyboard = event.source === "keyboard";
            if (event.type === "grab") {
                say(
                    `${name} grabbed at ${place}. Arrows move it, Shift with the arrows resizes it, Enter drops it, Escape puts it back.`,
                );
                return;
            }
            if (event.type === "cancel" || event.type === "drop-cancel") {
                say(`${name} put back.`);
                return;
            }
            const ends =
                event.type === "drop" ||
                event.type === "drag-stop" ||
                event.type === "resize-stop";
            if (event.refused) {
                if (keyboard || ends) say(`${name} cannot go there.`);
                return;
            }
            if (event.outside) return;
            if (event.type === "move" && keyboard) say(`${name}, ${place}.`);
            if (event.type === "resize" && keyboard) say(`${name}, ${size}.`);
            if (event.type === "drop" || event.type === "drag-stop")
                say(`${name} dropped at ${place}.`);
            if (event.type === "resize-stop") say(`${name} is ${size}.`);
        });
    }
}
