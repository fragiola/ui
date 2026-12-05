"use client";

import { swapItems } from "@fragiola/dnd-react/swappable";
import { useState } from "react";
import { Dnd } from "#/components/ui/dnd";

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

export default function DndSwappableExample() {
    const [metrics, setMetrics] = useState(METRICS);
    return (
        <section
            aria-label="Metrics"
            className="grid w-full max-w-lg grid-cols-2 gap-3 sm:grid-cols-3"
        >
            {metrics.map((metric, index) => (
                <Dnd.Swappable
                    key={metric.id}
                    id={metric.id}
                    index={index}
                    group="metrics"
                    onSwap={({ source, target, canceled }) => {
                        if (canceled || !target) return;
                        setMetrics((now) =>
                            swapItems(now, source.index, target.index),
                        );
                    }}
                >
                    <Dnd.Item
                        aria-label={metric.label}
                        className="flex-col items-start gap-1 py-3"
                    >
                        <span className="text-palette-accent/85">
                            {metric.label}
                        </span>
                        <span className="text-xl font-semibold tabular-nums">
                            {metric.value}
                        </span>
                    </Dnd.Item>
                </Dnd.Swappable>
            ))}
        </section>
    );
}
