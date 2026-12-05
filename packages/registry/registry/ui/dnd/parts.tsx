"use client";

import {
    DragOverlay as DragOverlayPrimitive,
    type DragOverlayProps,
} from "@fragiola/dnd-react";
import {
    Draggable as DraggablePrimitive,
    type DraggableProps,
    DragHandle as DragHandlePrimitive,
    type DragHandleProps as DragHandlePrimitiveProps,
} from "@fragiola/dnd-react/draggable";
import {
    Droppable as DroppablePrimitive,
    type DroppableProps,
    type DroppableState,
} from "@fragiola/dnd-react/droppable";
import {
    SortableGroup as SortableGroupPrimitive,
    type SortableGroupProps,
    Sortable as SortablePrimitive,
    type SortableProps,
} from "@fragiola/dnd-react/sortable";
import {
    Swappable as SwappablePrimitive,
    type SwappableProps,
} from "@fragiola/dnd-react/swappable";
import { GripVertical } from "lucide-react";
import type * as React from "react";
import { drag } from "#/families/drag";
import { cn } from "#/lib/cn";

// DnD's parts, styled. Dragging by pointer and keyboard, sorting, swapping,
// drop targets, the overlay, auto-scroll and RTL come from
// @fragiola/dnd-react; appearance comes from the `drag` family. Each part
// wraps the package's part of the same name, imported from its own entry
// (`/draggable`, `/droppable`, `/sortable`, `/swappable`; the overlay from
// the root), and only adds its member's classes: `render`, `ref`, handlers,
// the options and the rest pass through untouched (DragHandle and
// DragOverlay take only their own: the package's pass nothing else on), and
// `className` stays a string or a function of the part's state.
//
// The package's wrappers render no element of their own: each adds its
// behaviour to the one element it wraps, so the classes land on that element
// — the look travels with it, merged with its own className. For the same
// reason they set no `data-slot`: the element keeps its own (a registry
// Button's, an Item's), which other code reads, and the package's
// `data-dnd-part` names the part. Two parts add an element only when the
// app gives none: DragHandle draws a grip button, and DragOverlay its box
// (the package's `div`).
//
// Two pieces the package leaves to the app are parts here too: a List and an
// Item, plain elements wearing their member — what Template.Simple sorts.
//
// The model API (arrayMove, moveBetween, swapItems, the strategies,
// autoScroll, the hooks, useDragMonitor, createDragSpace, the types) is not
// re-exported: it is imported from the package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

// A part's className is a string or a function of its state: the member's
// classes go in front of either, and cn lets the consumer's win.
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return cn(base, className);
}

// A source's member, then `placeholder` when an overlay shows it instead
// (`translate={false}`): it stays in place, dimmed, with no lift.
function sourceClass(member: string, translate: boolean | undefined) {
    return translate === false ? cn(member, drag.placeholder()) : member;
}

// Makes its one child draggable, by pointer and keyboard (Space or Enter,
// the arrows, Escape). Name the child (`aria-label`, or its text).
function Draggable({ className, ...props }: DraggableProps) {
    return (
        <DraggablePrimitive
            className={withClass(
                sourceClass(drag.draggable(), props.translate),
                className,
            )}
            {...props}
        />
    );
}

// Makes its one child a drop target. A source it refuses turns it danger,
// from its state: a palette takes no Tailwind variant (families/drag.ts).
// The danger member comes last, so a palette class the consumer gives (the
// palette channel) does not swallow it.
function Droppable({ className, ...props }: DroppableProps) {
    return (
        <DroppablePrimitive
            className={(state: DroppableState) =>
                cn(
                    drag.droppable(),
                    typeof className === "function"
                        ? className(state)
                        : className,
                    state.refused && drag.refused(),
                )
            }
            {...props}
        />
    );
}

// Makes its one child an item of its `group`'s list. A list needs no
// container part; SortableGroup marks one when the list must take items
// while empty, or at its end.
function Sortable({ className, ...props }: SortableProps) {
    return (
        <SortablePrimitive
            className={withClass(
                sourceClass(drag.sortable(), props.translate),
                className,
            )}
            {...props}
        />
    );
}

// Marks its one child as its `group`'s container.
function SortableGroup({ className, ...props }: SortableGroupProps) {
    return (
        <SortableGroupPrimitive
            className={withClass(drag.sortableGroup(), className)}
            {...props}
        />
    );
}

// Makes its one child an item that swaps places with the items of its
// `group`.
function Swappable({ className, ...props }: SwappableProps) {
    return (
        <SwappablePrimitive
            className={withClass(
                sourceClass(drag.swappable(), props.translate),
                className,
            )}
            {...props}
        />
    );
}

type DragHandleProps = DragHandlePrimitiveProps & {
    /**
     * The default grip's name (default "Move"): say what it moves ("Move Report"). Only
     * the grip takes it: a child or a `render` given names itself.
     */
    "aria-label"?: string;
};

// Inside a draggable, sortable or swappable element, the only place its
// drag starts, and its tab stop. With no child and no `render`, it is a
// grip button named "Move" unless the consumer names it — say what it moves
// ("Move Report"). A child the app gives is the handle instead, and names
// itself: the package's DragHandle forwards no other prop to it.
function DragHandle({
    className,
    children,
    render,
    "aria-label": label = "Move",
    ...props
}: DragHandleProps) {
    const grip = children === undefined && render === undefined;
    return (
        <DragHandlePrimitive
            className={withClass(drag.handle(), className)}
            render={
                grip ? (
                    <button
                        type="button"
                        data-slot="dnd-drag-handle"
                        aria-label={label}
                    >
                        <GripVertical aria-hidden="true" />
                    </button>
                ) : (
                    render
                )
            }
            {...props}
        >
            {children}
        </DragHandlePrimitive>
    );
}

// What follows the pointer while a drag runs, portalled into the document's
// body: a lifted card with the app's content (a node, or a function of the
// drag). Rendered only during a drag; give the sources `translate={false}`
// so they stay in place meanwhile.
function DragOverlay({ className, render, ...props }: DragOverlayProps) {
    return (
        <DragOverlayPrimitive
            className={withClass(drag.overlay(), className)}
            render={render ?? <div data-slot="dnd-drag-overlay" />}
            {...props}
        />
    );
}

// A list to sort, when the page has none of its own: a column.
function List({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="dnd-list"
            className={cn(drag.list(), className)}
            {...props}
        />
    );
}

// A row to drag, when the page has none of its own: a card.
function Item({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="dnd-item"
            className={cn(drag.item(), className)}
            {...props}
        />
    );
}

export {
    Draggable,
    DragHandle,
    DragOverlay,
    Droppable,
    Item,
    List,
    Sortable,
    SortableGroup,
    Swappable,
};
