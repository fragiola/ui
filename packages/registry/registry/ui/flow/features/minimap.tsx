"use client";

import type { MinimapView } from "@fragiola/flow-react";
import {
    MiniMapMask as MiniMapMaskPrimitive,
    type MiniMapMaskProps,
    MiniMapNode as MiniMapNodePrimitive,
    type MiniMapNodeProps,
    MiniMap as MiniMapPrimitive,
    type MiniMapProps,
} from "@fragiola/flow-react/minimap";
import { graph } from "#/families/graph";
import { withClass } from "../parts";

// The minimap's parts, styled (`minimap()` in the Root's features): each
// imported from the package's `/minimap` entry, so a flow without a
// minimap ships none of it. MiniMap draws a MiniMapNode per node and the
// MiniMapMask unless given children of its own — these styled ones.

// The styled map's content: a node per node, then the mask.
function drawMap(view: MinimapView) {
    return (
        <>
            {view.nodes.map((entry) => (
                <MiniMapNode key={entry.nodeId} nodeId={entry.nodeId} />
            ))}
            <MiniMapMask />
        </>
    );
}

// A small map of the flow, raised at the canvas's bottom end corner; a drag
// on it pans and its wheel zooms the flow. Inside the Root, outside the
// Viewport. Its size is `width` × `height` pixels (200 × 150). An `img`
// of the flow: "Minimap" unless named.
function MiniMap({ className, children, ...props }: MiniMapProps) {
    return (
        <MiniMapPrimitive
            data-slot="flow-minimap"
            role="img"
            aria-label="Minimap"
            className={withClass(graph.minimap(), className)}
            {...props}
        >
            {children ?? drawMap}
        </MiniMapPrimitive>
    );
}

// A node in the minimap: its box, `ring` while selected.
function MiniMapNode({ className, ...props }: MiniMapNodeProps) {
    return (
        <MiniMapNodePrimitive
            data-slot="flow-minimap-node"
            className={withClass(graph.minimapNode(), className)}
            {...props}
        />
    );
}

// What the root does not show, veiled.
function MiniMapMask({ className, ...props }: MiniMapMaskProps) {
    return (
        <MiniMapMaskPrimitive
            data-slot="flow-minimap-mask"
            className={withClass(graph.minimapMask(), className)}
            {...props}
        />
    );
}

export { MiniMap, MiniMapMask, MiniMapNode };
