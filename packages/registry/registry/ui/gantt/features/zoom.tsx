"use client";

import type { GanttModel } from "@fragiola/gantt-react";
import { ZoomInIcon, ZoomOutIcon } from "lucide-react";
import * as React from "react";
import { Clickable } from "#/atoms/clickable";
import { iconSize } from "#/atoms/icon";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { ButtonGroup } from "#/ui/button-group";

// The zoom feature (`@fragiola/gantt-react/zoom`) adds no part: its levels
// are model state (the scales and the cell width), stepped by its commands,
// or by Ctrl or Cmd and the wheel over the chart. ZoomControl is the
// layer's piece for them: the registry's Button Group of two outline
// Clickables, "Zoom out" and "Zoom in", each disabled at the end of the
// levels. It takes the model (the Root's, from `useGanttRef` or the one the
// app made), so it sits anywhere: a toolbar above the chart. It needs no
// import of the entry: it runs the commands `zoom()` adds to the model.

// What it reads and runs on the model, whatever its types and features.
type ZoomModel = {
    get(query: string): unknown;
    run(command: string, payload: object): unknown;
    subscribe(listener: () => void): () => void;
};

type ZoomState = { level: number; cellWidth: number };

type ZoomLevel = { minCellWidth: number; maxCellWidth: number };

type ZoomControlProps = Omit<
    React.ComponentProps<typeof ButtonGroup.Root>,
    "children"
> & {
    /** the chart's model, with `zoom()` installed */
    // biome-ignore lint/suspicious/noExplicitAny: any chart's model, whatever its types and other features
    model: GanttModel<any, any>;
};

// Whether the model can zoom in and out, read again after every commit.
function useZoomBounds(model: ZoomModel) {
    const read = React.useCallback(() => {
        const zoom = model.get("zoom-level") as ZoomState;
        const levels = model.get("zoom-levels") as readonly ZoomLevel[];
        const level = levels[zoom.level];
        const first = zoom.level === 0;
        const last = zoom.level === levels.length - 1;
        return `${!(last && level && zoom.cellWidth >= level.maxCellWidth)}:${!(first && level && zoom.cellWidth <= level.minCellWidth)}`;
    }, [model]);
    const value = React.useSyncExternalStore(
        React.useCallback((listener) => model.subscribe(listener), [model]),
        read,
        read,
    );
    const [zoomIn, zoomOut] = value.split(":");
    return { zoomIn: zoomIn === "true", zoomOut: zoomOut === "true" };
}

function ZoomControl({ model, className, ...props }: ZoomControlProps) {
    const zoom = model as unknown as ZoomModel;
    const can = useZoomBounds(zoom);
    return (
        <ButtonGroup.Root
            aria-label="Zoom"
            data-slot="gantt-zoom-control"
            className={cn(timeline.zoomControl(), className)}
            {...props}
        >
            <Clickable.Button
                variant="outline"
                shape="square"
                size="sm"
                aria-label="Zoom out"
                disabled={!can.zoomOut}
                onClick={() => zoom.run("zoom.out", {})}
            >
                <ZoomOutIcon aria-hidden className={iconSize.buttonSm} />
            </Clickable.Button>
            <Clickable.Button
                variant="outline"
                shape="square"
                size="sm"
                aria-label="Zoom in"
                disabled={!can.zoomIn}
                onClick={() => zoom.run("zoom.in", {})}
            >
                <ZoomInIcon aria-hidden className={iconSize.buttonSm} />
            </Clickable.Button>
        </ButtonGroup.Root>
    );
}

export { ZoomControl };
