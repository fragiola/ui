"use client";

import {
    NodeResizer as NodeResizerPrimitive,
    type NodeResizerProps,
    RESIZE_POSITIONS,
    ResizeHandle as ResizeHandlePrimitive,
    type ResizeHandleProps,
} from "@fragiola/flow-react/resize";
import { graph } from "#/families/graph";
import { withClass } from "../parts";

// The node resizer's parts, styled (`resize()` in the Root's features):
// imported from the package's `/resize` entry, so a flow that resizes
// nothing ships none of it. NodeResizer draws a ResizeHandle at each corner
// and side unless given its own — these styled ones.

// A node's resizer, inside its Node: render it while the node may be
// resized (while it is selected, say). Its limits (`minWidth`, …,
// `keepAspectRatio`, `direction`) are the node's own.
function NodeResizer({ children, nodeId, ...props }: NodeResizerProps) {
    return (
        <NodeResizerPrimitive
            data-slot="flow-node-resizer"
            nodeId={nodeId}
            {...props}
        >
            {children ??
                RESIZE_POSITIONS.map((position) => (
                    <ResizeHandle
                        key={position}
                        position={position}
                        nodeId={nodeId}
                    />
                ))}
        </NodeResizerPrimitive>
    );
}

// A corner or side its node is resized from (`position`); a side is a
// line (`variant="line"`). With `keyboard()` it takes focus and the arrows
// resize: name it (`aria-label`, "Resize from the top left corner"). A
// corner draws the handle's mark unless given children.
function ResizeHandle({ className, children, ...props }: ResizeHandleProps) {
    const corner = props.position.includes("-");
    return (
        <ResizeHandlePrimitive
            data-slot="flow-resize-handle"
            variant={corner ? undefined : "line"}
            className={withClass(graph.resizeHandle(), className)}
            {...props}
        >
            {children ??
                (corner ? (
                    <span
                        data-slot="flow-resize-mark"
                        aria-hidden
                        className={graph.resizeMark()}
                    />
                ) : null)}
        </ResizeHandlePrimitive>
    );
}

export { NodeResizer, ResizeHandle };
