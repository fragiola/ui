"use client";

import {
    arrayMove,
    type SortableGroupProps,
    type SortEndEvent,
} from "@fragiola/dnd-react/sortable";
import * as React from "react";
import { DragHandle, Item, List, Sortable, SortableGroup } from "../parts";

// Dnd.Template.Simple — a sortable list in one line, so a page does not
// assemble the parts every time:
//
//   <Dnd.Template.Simple
//       items={tasks}
//       itemKey={(task) => task.id}
//       itemLabel={(task) => task.title}
//       onReorder={setTasks}
//   />
//
// A List marked as its group's container, then each item as a Sortable Item
// — a drag handle at its inline start, then the content `children` gives
// (its label without it). Sorted by pointer, touch and the keyboard (on the
// handle: Space or Enter grabs, the arrows move it slot by slot, Space or
// Enter drops, Escape cancels); the neighbours glide aside. It is assembled
// from the `Dnd.*` parts and nothing else: a list that outgrows it (several
// lists, an overlay, actions in a row) copies this file and edits the
// parts. Other templates are examples to copy, never registry code.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density.
// 3. One className, going to the main piece (the List): the palette channel.
//
// Forbidden: itemProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 7: items, onReorder (the new order), children
// (an item's content), itemKey (an item's id), itemLabel (an item's name),
// handle (drag from a grip, or from the whole row) and className. The
// group's own props — group, strategy, scope, space, disabled, accepts,
// data — are behaviour, forwarded via ...props (the items get the same
// group, strategy, scope, space and disabled), not template configuration.
// If an eighth is needed, stop and record it. It sorts within its one list:
// a move from or into another group is left alone (compose the parts for a
// board).
//
// Names: each item is named by its label (its key without `itemLabel`), its
// handle "Move <label>". The words announced while sorting stay the app's
// (the package's contract): listen with useDragMonitor.

type Key = string | number;

type SimpleProps<T> = Omit<
    SortableGroupProps,
    "group" | "children" | "className" | "render" | "style" | "ref"
> & {
    /** The list, in its order. */
    items: readonly T[];
    /** The list in its new order, after a drop that moved an item. */
    onReorder: (items: T[]) => void;
    /** What an item shows, after its handle (default: its label). */
    children?: (item: T) => React.ReactNode;
    /** An item's id (default: the item itself when it is a string or a number, else its `id`). */
    itemKey?: (item: T) => Key;
    /** An item's name: its accessible name and its handle's (default: its key). */
    itemLabel?: (item: T) => string;
    /** Whether an item drags from a grip at its start (default) or from anywhere on it. */
    handle?: boolean;
    className?: string;
} & {
    /** The list's group name (default: one of its own): the group's, forwarded. */
    group?: SortableGroupProps["group"];
};

function keyOf(item: unknown): Key {
    if (typeof item === "string" || typeof item === "number") return item;
    return (item as { id: Key }).id;
}

function Simple<T>({
    items,
    onReorder,
    children,
    itemKey = keyOf,
    itemLabel,
    handle = true,
    className,
    group,
    ...groupProps
}: SimpleProps<T>) {
    const own = React.useId();
    const name = group ?? own;
    const { strategy, scope, space, disabled } = groupProps;
    const onSortEnd = (event: SortEndEvent) => {
        if (
            event.canceled ||
            event.from.group !== name ||
            event.to.group !== name ||
            event.from.index === event.to.index
        ) {
            return;
        }
        onReorder(arrayMove(items, event.from.index, event.to.index));
    };
    return (
        <SortableGroup group={name} {...groupProps}>
            <List role="list" className={className}>
                {items.map((item, index) => {
                    const key = itemKey(item);
                    const label = itemLabel?.(item) ?? String(key);
                    return (
                        <Sortable
                            key={key}
                            id={key}
                            index={index}
                            group={name}
                            strategy={strategy}
                            scope={scope}
                            space={space}
                            disabled={disabled}
                            onSortEnd={onSortEnd}
                        >
                            <Item role="listitem" aria-label={label}>
                                {handle && (
                                    <DragHandle aria-label={`Move ${label}`} />
                                )}
                                {children ? children(item) : label}
                            </Item>
                        </Sortable>
                    );
                })}
            </List>
        </SortableGroup>
    );
}

export { Simple as TemplateSimple };
