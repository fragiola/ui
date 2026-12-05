"use client";

import {
    type ControlsProps,
    type FitViewProps,
    Flow as FlowPrimitive,
    type ToggleInteractiveProps,
    type ZoomInProps,
    type ZoomOutProps,
} from "@fragiola/flow-react";
import {
    LockIcon,
    LockOpenIcon,
    MaximizeIcon,
    MinusIcon,
    PlusIcon,
} from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { graph } from "#/families/graph";
import { ButtonGroup } from "#/ui/button-group";
import { withClass } from "./parts";

// The viewport's buttons, composed from the registry: Controls is a
// vertical Button Group, raised over the canvas, and each button an icon
// Clickable (`variant="icon"`, square, small) rendered by the package's
// primitive — its action, its `disabled` while the engine refuses it
// (`data-disabled`) and the lock's `aria-pressed` are the package's. Each
// has an icon and an English name unless given children or an
// `aria-label` of the app's (the package writes no text). A `render` of
// the app's replaces the Clickable.

// The Clickable a control button renders: the package's props and the
// button's className merge into it (its `disabled` dims it).
const ICON_BUTTON = (
    <Clickable.Button variant="icon" shape="square" size="sm" />
);

// The controls: inside the Root, outside the Viewport, at its bottom start
// corner. A `group`: "Flow controls" unless named.
function Controls({ className, render, ...props }: ControlsProps) {
    return (
        <FlowPrimitive.Controls
            data-slot="flow-controls"
            aria-label="Flow controls"
            render={render ?? <ButtonGroup.Root orientation="vertical" />}
            className={withClass(graph.controls(), className)}
            {...props}
        />
    );
}

// Zooms in by a step around the root's centre.
function ZoomIn({ render, children, ...props }: ZoomInProps) {
    return (
        <FlowPrimitive.ZoomIn
            data-slot="flow-zoom-in"
            aria-label="Zoom in"
            render={render ?? ICON_BUTTON}
            {...props}
        >
            {children ?? <PlusIcon aria-hidden />}
        </FlowPrimitive.ZoomIn>
    );
}

// Zooms out by a step around the root's centre.
function ZoomOut({ render, children, ...props }: ZoomOutProps) {
    return (
        <FlowPrimitive.ZoomOut
            data-slot="flow-zoom-out"
            aria-label="Zoom out"
            render={render ?? ICON_BUTTON}
            {...props}
        >
            {children ?? <MinusIcon aria-hidden />}
        </FlowPrimitive.ZoomOut>
    );
}

// Fits every node (or `nodeIds`) in view.
function FitView({ render, children, ...props }: FitViewProps) {
    return (
        <FlowPrimitive.FitView
            data-slot="flow-fit-view"
            aria-label="Fit view"
            render={render ?? ICON_BUTTON}
            {...props}
        >
            {children ?? <MaximizeIcon aria-hidden />}
        </FlowPrimitive.FitView>
    );
}

// Locks the flow (no dragging, connecting or selecting; pan and zoom
// stay) and unlocks it: a toggle, pressed while locked, its icon the lock's
// state.
function ToggleInteractive({
    render,
    children,
    className,
    ...props
}: ToggleInteractiveProps) {
    return (
        <FlowPrimitive.ToggleInteractive
            data-slot="flow-toggle-interactive"
            aria-label="Lock"
            render={
                render ??
                ((buttonProps, state) => (
                    <Clickable.Button
                        variant="icon"
                        shape="square"
                        size="sm"
                        {...buttonProps}
                    >
                        {children ??
                            (state.interactive ? (
                                <LockOpenIcon aria-hidden />
                            ) : (
                                <LockIcon aria-hidden />
                            ))}
                    </Clickable.Button>
                ))
            }
            className={withClass(graph.toggleInteractive(), className)}
            {...props}
        >
            {children}
        </FlowPrimitive.ToggleInteractive>
    );
}

export { Controls, FitView, ToggleInteractive, ZoomIn, ZoomOut };
