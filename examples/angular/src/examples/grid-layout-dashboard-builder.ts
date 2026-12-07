import { Component, ElementRef, signal, viewChild } from "@angular/core";
import {
    createGridLayoutRef,
    type DropDetails,
    injectGridLayoutEvents,
    type Layout,
} from "@fragiola/grid-layout-angular";
import {
    LucideChartLine,
    LucideDynamicIcon,
    LucideGauge,
    type LucideIcon,
    LucideStickyNote,
    LucideX,
} from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { GRID_LAYOUT } from "#/components/ui/grid-layout";

// A dashboard builder composed from the parts, for what Template.Simple does
// not do: a sidebar of widgets to drag in (drag sources outside the grid,
// through a `gridLayoutRef`), a remove button in each card's header, a
// corner handle only, and announcements in the app's own words. Drag a
// widget onto the grid — or Tab to it and press Enter, place it with the
// arrows and Enter again. The layout never holds what an item shows: the
// app keeps it, by id. Copy it and change what your app needs.

type Kind = "metric" | "chart" | "note";

const KINDS: Record<
    Kind,
    { title: string; icon: LucideIcon; w: number; h: number }
> = {
    metric: { title: "Metric", icon: LucideGauge, w: 3, h: 2 },
    chart: { title: "Chart", icon: LucideChartLine, w: 6, h: 3 },
    note: { title: "Note", icon: LucideStickyNote, w: 3, h: 3 },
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

@Component({
    selector: "example-grid-layout-dashboard-builder",
    imports: [GRID_LAYOUT, CLICKABLE, LucideDynamicIcon, LucideX],
    template: `
        <div class="flex h-full gap-4 p-4">
            <aside aria-label="Widgets" class="flex w-40 shrink-0 flex-col gap-2">
                <p class="text-palette-accent/85">Drag a widget in</p>
                @for (kind of kindList; track kind) {
                    <div
                        [fuiGridLayoutDragSource]="{ w: kinds[kind].w, h: kinds[kind].h, minW: 2, minH: 2 }"
                        [gridLayoutRef]="gridLayoutRef"
                        [itemId]="nextId(kind)"
                        [data]="kind"
                        [attr.aria-label]="kinds[kind].title + ' widget'"
                    >
                        <svg [lucideIcon]="kinds[kind].icon" aria-hidden="true"></svg>
                        {{ kinds[kind].title }}
                    </div>
                }
                <p role="status" class="text-xs text-palette-accent/85">{{ message() }}</p>
            </aside>
            <div
                #grid
                fuiGridLayoutRoot
                [gridLayoutRef]="gridLayoutRef"
                [defaultLayout]="start"
                [rowHeight]="56"
                (dropped)="add($event)"
                aria-label="Your dashboard"
                class="min-h-full flex-1 self-start"
            >
                <div fuiGridLayoutCells></div>
                <ng-template fuiGridLayoutItems let-item>
                    @let kind = kindOf()[item.id] ?? "note";
                    @let name = nameOf(item.id);
                    <div [fuiGridLayoutItem]="item.id" [attr.aria-label]="name">
                        <div fuiGridLayoutHeader>
                            <div fuiGridLayoutDragHandle [aria-label]="'Move ' + name"></div>
                            <span fuiGridLayoutTitle>{{ name }}</span>
                            <button
                                fuiClickableButton
                                variant="icon"
                                size="sm"
                                shape="square"
                                class="-me-2"
                                [attr.aria-label]="'Remove ' + name"
                                (click)="remove(item.id)"
                            >
                                <svg lucideX aria-hidden="true"></svg>
                            </button>
                        </div>
                        <div fuiGridLayoutContent>
                            @switch (kind) {
                                @case ("metric") {
                                    <div class="flex flex-col gap-0.5">
                                        <span class="text-2xl font-semibold tabular-nums">1,284</span>
                                        <span class="text-palette-accent/85">Orders today</span>
                                    </div>
                                }
                                @case ("chart") {
                                    <svg
                                        viewBox="0 0 100 32"
                                        preserveAspectRatio="none"
                                        aria-hidden="true"
                                        class="size-full min-h-8 fill-none stroke-palette-ring stroke-2"
                                    >
                                        <path
                                            vector-effect="non-scaling-stroke"
                                            d="M0 26 L14 20 L28 23 L42 12 L56 16 L70 8 L84 11 L100 4"
                                        />
                                    </svg>
                                }
                                @default {
                                    <p class="text-palette-accent/85">Ship the report. Review the funnel.</p>
                                }
                            }
                        </div>
                        <div fuiGridLayoutResizeHandle side="bottom-end"></div>
                    </div>
                </ng-template>
                <div fuiGridLayoutPlaceholder></div>
            </div>
            <div fuiGridLayoutDragPreview [gridLayoutRef]="gridLayoutRef">
                <ng-template let-state>{{ titleOf(state.data) }}</ng-template>
            </div>
        </div>
    `,
})
export default class GridLayoutDashboardBuilder {
    protected readonly kinds = KINDS;
    protected readonly kindList = Object.keys(KINDS) as Kind[];
    protected readonly start = START;
    protected readonly gridLayoutRef = createGridLayoutRef();
    protected readonly kindOf = signal(START_KINDS);
    protected readonly message = signal("");
    private readonly grid = viewChild.required("grid", { read: ElementRef });

    constructor() {
        // Says each step in the app's words: the grid tells it (grab, move,
        // resize, drop, cancel), a live region reads it.
        injectGridLayoutEvents((event) => {
            const name = event.external
                ? `New ${KINDS[event.data as Kind]?.title ?? "widget"}`
                : this.nameOf(event.itemId);
            const { x, y, w, h } = event.item;
            const place = `column ${x + 1}, row ${y + 1}`;
            const size = `${w} columns by ${h} rows`;
            const keyboard = event.source === "keyboard";
            const say = (text: string) => this.message.set(text);
            if (event.type === "grab") say(`${name} grabbed, at ${place}.`);
            if (event.type === "cancel" || event.type === "drop-cancel")
                say(`${name} put back.`);
            // A step that ends, or one the keyboard takes: never each frame
            // of a pointer's drag.
            const step =
                keyboard ||
                event.type === "drop" ||
                event.type === "drag-stop" ||
                event.type === "resize-stop";
            if (event.refused && step && event.type !== "grab")
                say(`${name} cannot go there.`);
            if (event.refused || event.outside) return;
            if (event.type === "move" && keyboard) say(`${name}, ${place}.`);
            if (event.type === "resize" && keyboard) say(`${name}, ${size}.`);
            if (event.type === "drop" || event.type === "drag-stop")
                say(`${name} dropped at ${place}.`);
            if (event.type === "resize-stop") say(`${name} is ${size}.`);
        }, this.gridLayoutRef);
    }

    protected nameOf(id: string): string {
        const kind = this.kindOf()[id];
        return kind ? `${KINDS[kind].title} ${id.split("-")[1]}` : id;
    }

    /** A new widget's id: its kind and the next number of that kind. */
    protected nextId(kind: Kind): string {
        const kinds = this.kindOf();
        const numbers = Object.keys(kinds)
            .filter((id) => kinds[id] === kind)
            .map((id) => Number(id.split("-")[1]));
        return `${kind}-${Math.max(0, ...numbers) + 1}`;
    }

    protected titleOf(data: unknown): string | undefined {
        return KINDS[data as Kind]?.title;
    }

    protected add({ item, data }: DropDetails): void {
        this.kindOf.update((all) => ({ ...all, [item.id]: data as Kind }));
    }

    protected remove(id: string): void {
        this.message.set(`${this.nameOf(id)} removed.`);
        this.gridLayoutRef.current?.model.run("item.remove", { itemId: id });
        this.kindOf.update(({ [id]: _removed, ...rest }) => rest);
        // The focus was on the removed card's button: move it to the first
        // card's handle, so the keyboard stays in the grid.
        requestAnimationFrame(() =>
            (this.grid().nativeElement as HTMLElement)
                .querySelector<HTMLElement>(
                    "[data-grid-layout-part=drag-handle]",
                )
                ?.focus(),
        );
    }
}
