import { Component, signal } from "@angular/core";
import { type SwapEvent, swapItems } from "@fragiola/dnd-angular/swappable";
import { DND } from "#/components/ui/dnd";

// Swappable tiles, composed from the parts: each tile is a Swappable Item.
// Drag one over another and that one glides into its place, marked by the
// drop outline; drop it and the two trade places. From the keyboard, Tab to
// a tile: Space or Enter grabs, the arrows go from tile to tile, Space or
// Enter swaps and Escape cancels.
type Metric = { id: string; label: string; value: string };

const METRICS: Metric[] = [
    { id: "revenue", label: "Revenue", value: "$48.2k" },
    { id: "orders", label: "Orders", value: "1,284" },
    { id: "visitors", label: "Visitors", value: "23.9k" },
    { id: "uptime", label: "Uptime", value: "99.98%" },
    { id: "refunds", label: "Refunds", value: "12" },
    { id: "rating", label: "Rating", value: "4.8" },
];

@Component({
    selector: "example-dnd-swappable",
    imports: [DND],
    host: { class: "contents" },
    template: `
        <section aria-label="Metrics" class="grid w-full max-w-lg grid-cols-2 gap-3 sm:grid-cols-3">
            @for (metric of metrics(); track metric.id) {
                <div
                    fuiDndItem
                    [fuiDndSwappable]="metric.id"
                    [index]="$index"
                    group="metrics"
                    (swap)="onSwap($event)"
                    [attr.aria-label]="metric.label"
                    class="flex-col items-start gap-1 py-3"
                >
                    <span class="text-palette-accent/85">{{ metric.label }}</span>
                    <span class="text-xl font-semibold tabular-nums">{{ metric.value }}</span>
                </div>
            }
        </section>
    `,
})
export default class DndSwappableExample {
    protected readonly metrics = signal(METRICS);

    protected onSwap({ source, target, canceled }: SwapEvent) {
        if (canceled || !target) return;
        this.metrics.update((now) =>
            swapItems(now, source.index, target.index),
        );
    }
}
