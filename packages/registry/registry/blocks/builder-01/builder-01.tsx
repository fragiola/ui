"use client";

import {
    type DropDetails,
    useGridLayoutRef,
} from "@fragiola/grid-layout-react";
import { PencilIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { Announcer } from "#/blocks/builder-01/components/announcer";
import { WidgetBody } from "#/blocks/builder-01/components/widget-body";
import { WidgetCatalog } from "#/blocks/builder-01/components/widget-catalog";
import {
    BREAKPOINTS,
    COLUMNS,
    START_KINDS,
    START_LAYOUTS,
    WIDGETS,
    type WidgetKind,
} from "#/blocks/builder-01/data";
import { cn } from "#/lib/cn";
import { GridLayout } from "#/ui/grid-layout";
import { Toggle } from "#/ui/toggle";
import { Tooltip } from "#/ui/tooltip";

// Builder 01 — a dashboard the user assembles: a catalog of widgets to
// drag onto a Grid Layout canvas (or bring in from the keyboard), cards to
// move, resize and remove, an edit mode that shows the handles and a view
// mode that hides them, and a reset to the starting dashboard. The grid is
// twelve columns wide and one on a phone; narrower than 48rem (the block's
// own width) the catalog sits above it.
//
// The layout never holds what a card shows: the block keeps each card's
// kind by its id. Saving the layout is the app's (`onLayoutChange`).
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Builder01({ className }: { className?: string }) {
    const gridLayoutRef = useGridLayoutRef();
    const grid = useRef<HTMLElement>(null);
    const hintId = useId();
    const titleId = useId();
    const [kinds, setKinds] = useState(START_KINDS);
    const [editing, setEditing] = useState(true);
    const [message, setMessage] = useState("");

    const numberOf = (id: string) => Number(id.split("-")[1] ?? 1);
    const nameOf = (id: string) => {
        const kind = kinds[id];
        return kind ? `${WIDGETS[kind].title} ${numberOf(id)}` : id;
    };
    // A new widget's id: its kind and the next number of that kind.
    const nextId = (kind: WidgetKind) => {
        const numbers = Object.keys(kinds)
            .filter((id) => kinds[id] === kind)
            .map(numberOf);
        return `${kind}-${Math.max(0, ...numbers) + 1}`;
    };
    const add = ({ item, data }: DropDetails) =>
        setKinds((all) => ({ ...all, [item.id]: data as WidgetKind }));
    const remove = (id: string) => {
        gridLayoutRef.current?.model.run("item.remove", { itemId: id });
        setKinds(({ [id]: _removed, ...rest }) => rest);
        setMessage(`${nameOf(id)} removed.`);
        // The focus was on the removed card's button: it goes to the first
        // card's handle, so the keyboard stays in the grid.
        requestAnimationFrame(() => {
            const handle = grid.current?.querySelector<HTMLElement>(
                "[data-grid-layout-part=drag-handle]",
            );
            // No card left: back to the first drag source.
            const source =
                grid.current?.ownerDocument.querySelector<HTMLElement>(
                    "[data-slot=grid-layout-drag-source]",
                );
            (handle ?? source)?.focus();
        });
    };
    const reset = () => {
        gridLayoutRef.current?.model.run("layouts.set", {
            layouts: START_LAYOUTS,
        });
        setKinds(START_KINDS);
        setMessage("The dashboard is back to its starting widgets.");
    };
    const empty = Object.keys(kinds).length === 0;

    return (
        <div
            className={cn(
                "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
                <div className="flex min-w-0 flex-1 flex-col">
                    <Text.Heading id={titleId} className="text-lg">
                        Dashboard builder
                    </Text.Heading>
                    <p
                        role="status"
                        className="min-h-5 text-sm text-palette-accent/85"
                    >
                        {message}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Toggle
                        variant="outline"
                        size="sm"
                        pressed={editing}
                        onPressedChange={(next) => {
                            setEditing(next);
                            setMessage(
                                next
                                    ? "Edit mode: drag, size and remove widgets."
                                    : "View mode: the layout is locked.",
                            );
                        }}
                    >
                        <PencilIcon aria-hidden="true" />
                        Edit layout
                    </Toggle>
                    <Clickable.Button
                        variant="outline"
                        size="sm"
                        onClick={reset}
                    >
                        <RotateCcwIcon aria-hidden="true" />
                        Reset
                    </Clickable.Button>
                </div>
            </header>
            <div className="flex min-h-0 flex-1 flex-col overflow-auto @3xl:flex-row @3xl:overflow-hidden">
                {editing && (
                    <WidgetCatalog
                        gridLayoutRef={gridLayoutRef}
                        nextId={nextId}
                        hintId={hintId}
                    />
                )}
                <section
                    aria-labelledby={titleId}
                    className="flex min-w-0 flex-1 flex-col gap-2 p-2 @3xl:min-h-0 @3xl:overflow-auto"
                >
                    {empty && (
                        <p className="px-2 pt-2 text-sm text-palette-accent/85">
                            No widgets yet.{" "}
                            {editing
                                ? "Bring one in from the catalog, or reset the dashboard."
                                : "Turn on Edit layout to add some."}
                        </p>
                    )}
                    <GridLayout.Root
                        ref={grid}
                        gridLayoutRef={gridLayoutRef}
                        defaultLayouts={START_LAYOUTS}
                        breakpoints={BREAKPOINTS}
                        cols={COLUMNS}
                        rowHeight={64}
                        draggable={editing}
                        resizable={editing}
                        onDrop={add}
                        aria-label="Dashboard canvas"
                        className="min-h-40 flex-1"
                    >
                        <Announcer nameOf={nameOf} onMessage={setMessage} />
                        <GridLayout.Cells />
                        <GridLayout.Items>
                            {(item) => {
                                const kind = kinds[item.id] ?? "note";
                                const name = nameOf(item.id);
                                return (
                                    <GridLayout.Item
                                        itemId={item.id}
                                        aria-label={name}
                                    >
                                        <GridLayout.Header>
                                            {editing && (
                                                <GridLayout.DragHandle
                                                    aria-label={`Move ${name}`}
                                                    aria-describedby={hintId}
                                                />
                                            )}
                                            <GridLayout.Title>
                                                {name}
                                            </GridLayout.Title>
                                            {editing && (
                                                <Tooltip.Root>
                                                    <Tooltip.Trigger
                                                        render={
                                                            <Clickable.Button
                                                                variant="icon"
                                                                size="sm"
                                                                shape="square"
                                                                className="-me-2"
                                                                aria-label={`Remove ${name}`}
                                                                onClick={() =>
                                                                    remove(
                                                                        item.id,
                                                                    )
                                                                }
                                                            />
                                                        }
                                                    >
                                                        <XIcon aria-hidden="true" />
                                                    </Tooltip.Trigger>
                                                    <Tooltip.Content>
                                                        Remove
                                                    </Tooltip.Content>
                                                </Tooltip.Root>
                                            )}
                                        </GridLayout.Header>
                                        <GridLayout.Content>
                                            <WidgetBody
                                                kind={kind}
                                                index={numberOf(item.id)}
                                            />
                                        </GridLayout.Content>
                                        {editing && (
                                            <GridLayout.ResizeHandle side="bottom-end" />
                                        )}
                                    </GridLayout.Item>
                                );
                            }}
                        </GridLayout.Items>
                        <GridLayout.Placeholder />
                    </GridLayout.Root>
                </section>
            </div>
            <GridLayout.DragPreview gridLayoutRef={gridLayoutRef}>
                {(state) => WIDGETS[state.data as WidgetKind]?.title}
            </GridLayout.DragPreview>
        </div>
    );
}
