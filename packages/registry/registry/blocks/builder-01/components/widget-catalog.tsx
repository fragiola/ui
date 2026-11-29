"use client";

import { type GridLayoutRef, useBreakpoint } from "@fragiola/grid-layout-react";
import {
    ChartLineIcon,
    GaugeIcon,
    ListChecksIcon,
    type LucideIcon,
    StickyNoteIcon,
} from "lucide-react";
import {
    MIN_SIZE,
    WIDGET_KINDS,
    WIDGETS,
    type WidgetKind,
} from "#/blocks/builder-01/data";
import { GridLayout } from "#/ui/grid-layout";
import { Kbd } from "#/ui/kbd";

const ICONS: Record<WidgetKind, LucideIcon> = {
    metric: GaugeIcon,
    chart: ChartLineIcon,
    tasks: ListChecksIcon,
    note: StickyNoteIcon,
};

// The widgets to bring in: each is a drag source outside the grid, so it
// takes the grid's `gridLayoutRef`. Drag one onto the canvas, or Tab to it
// and press Enter, place it with the arrows and press Enter again. A new
// widget is never wider than the grid's columns (one on a phone).
export function WidgetCatalog({
    gridLayoutRef,
    nextId,
    hintId,
}: {
    gridLayoutRef: GridLayoutRef;
    nextId: (kind: WidgetKind) => string;
    hintId: string;
}) {
    const cols = useBreakpoint(gridLayoutRef)?.cols ?? 12;
    return (
        <aside
            aria-labelledby={`${hintId}-title`}
            className="flex shrink-0 flex-col gap-3 border-b border-palette-line p-4 @3xl:w-56 @3xl:border-e @3xl:border-b-0"
        >
            <h2 id={`${hintId}-title`} className="text-sm font-medium">
                Widgets
            </h2>
            <ul className="grid grid-cols-2 gap-2 @3xl:grid-cols-1">
                {WIDGET_KINDS.map((kind) => {
                    const { title, description, w, h } = WIDGETS[kind];
                    const Icon = ICONS[kind];
                    return (
                        <li key={kind} className="min-w-0">
                            <GridLayout.DragSource
                                gridLayoutRef={gridLayoutRef}
                                itemId={nextId(kind)}
                                item={{
                                    w: Math.min(w, cols),
                                    h,
                                    minW: Math.min(MIN_SIZE.minW, cols),
                                    minH: MIN_SIZE.minH,
                                }}
                                data={kind}
                                aria-label={`${title} widget: ${description}`}
                                aria-describedby={hintId}
                                className="w-full"
                            >
                                <Icon aria-hidden="true" />
                                <span className="truncate">{title}</span>
                            </GridLayout.DragSource>
                        </li>
                    );
                })}
            </ul>
            <p id={hintId} className="text-xs text-palette-accent/85">
                Drag a widget onto the canvas, or focus it and press{" "}
                <Kbd>Enter</Kbd>, move it with the arrows and press{" "}
                <Kbd>Enter</Kbd> again. On a card, <Kbd>Space</Kbd> grabs it and{" "}
                <Kbd>Shift</Kbd> with the arrows resizes it.
            </p>
        </aside>
    );
}
