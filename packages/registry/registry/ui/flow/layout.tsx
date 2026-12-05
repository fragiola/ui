"use client";

import {
    type AnyTypes,
    Flow as FlowPrimitive,
    type FlowTypes,
    type NodeProps,
} from "@fragiola/flow-react";
import type * as React from "react";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";
import { withClass } from "./parts";

// Pieces the package leaves to the app, as parts: a sub-flow's Group (the
// package's Node wearing the group's member: no element marks a parent
// node, so the app picks the part for the node it draws as a group), its
// GroupLabel, and a Panel over the canvas.

// A sub-flow's parent node (`subflows()`): the package's Node as a dashed
// region, the size the document gives it. Draw it before its children in
// the Nodes' list, so it is under them. A `group`: name it with
// `aria-label`, or its GroupLabel's text does.
function Group<T extends FlowTypes = AnyTypes>({
    className,
    ...props
}: NodeProps<T>) {
    return (
        <FlowPrimitive.Node<T>
            data-slot="flow-group"
            role="group"
            className={withClass(graph.group(), className)}
            {...props}
        />
    );
}

// A group's name, at its top start corner.
function GroupLabel({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="flow-group-label"
            className={cn(graph.groupLabel(), className)}
            {...props}
        />
    );
}

// A panel of the app's over the canvas (a legend, a list of nodes to add):
// inside the Root, outside the Viewport, at its top start corner unless
// placed by its className. It marks itself so that a press on it pans
// nothing and its wheel scrolls it, not the view (`data-flow-no-gesture`,
// `data-flow-no-wheel`).
function Panel({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="flow-panel"
            data-flow-no-gesture=""
            data-flow-no-wheel=""
            className={cn(graph.panel(), className)}
            {...props}
        />
    );
}

export { Group, GroupLabel, Panel };
