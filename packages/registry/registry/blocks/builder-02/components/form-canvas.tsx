"use client";

import {
    type DropDetails,
    type GridLayoutRef,
    type Layout,
    useGridLayoutEvents,
} from "@fragiola/grid-layout-react";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    type FormField,
} from "#/blocks/builder-02/data";
import { GridLayout } from "#/ui/grid-layout";
import { Toggle } from "#/ui/toggle";
import { Tooltip } from "#/ui/tooltip";

// The form's fields, top to bottom, as cards on a one-column Grid Layout:
// vertical compaction closes every gap, so a card dragged above another
// takes its place and the rest move down. Reorder by dragging a card's
// handle, or focus it, press Space, move it with the up and down arrows
// and press Enter. The layout is the block's (controlled), so the order
// survives a change of layout between phone and desktop.
export function FormCanvas({
    gridLayoutRef,
    layout,
    onLayoutChange,
    fields,
    selectedId,
    onSelect,
    onRemove,
    onDrop,
    onMessage,
    hintId,
}: {
    gridLayoutRef: GridLayoutRef;
    layout: Layout;
    onLayoutChange: (layout: Layout) => void;
    fields: Record<string, FormField>;
    selectedId: string | undefined;
    onSelect: (id: string | undefined) => void;
    onRemove: (id: string) => void;
    onDrop: (drop: DropDetails) => void;
    onMessage: (message: string) => void;
    hintId: string;
}) {
    return (
        <section aria-label="Form canvas" className="flex flex-col gap-2 p-2">
            {layout.length === 0 && (
                <p className="px-2 pt-2 text-sm text-palette-accent/85">
                    The form has no fields. Add one from the palette.
                </p>
            )}
            <GridLayout.Root
                gridLayoutRef={gridLayoutRef}
                layout={layout}
                onLayoutChange={onLayoutChange}
                cols={1}
                rowHeight={40}
                resizable={false}
                onDrop={onDrop}
                aria-label="Fields, in the form's order"
                className="min-h-32"
            >
                <Announcer fields={fields} onMessage={onMessage} />
                <GridLayout.Items>
                    {(item) => {
                        const field = fields[item.id];
                        const label = field?.label || "Untitled field";
                        return (
                            <GridLayout.Item
                                itemId={item.id}
                                aria-label={label}
                            >
                                <GridLayout.Header>
                                    <GridLayout.DragHandle
                                        aria-label={`Move ${label}`}
                                        aria-describedby={hintId}
                                    />
                                    <GridLayout.Title>
                                        {label}
                                        {field?.required && (
                                            <span aria-hidden="true"> *</span>
                                        )}
                                    </GridLayout.Title>
                                    <Tooltip.Root>
                                        <Tooltip.Trigger
                                            render={
                                                <Toggle
                                                    size="sm"
                                                    shape="square"
                                                    aria-label={`Edit ${label}`}
                                                    pressed={
                                                        selectedId === item.id
                                                    }
                                                    onPressedChange={(
                                                        pressed,
                                                    ) =>
                                                        onSelect(
                                                            pressed
                                                                ? item.id
                                                                : undefined,
                                                        )
                                                    }
                                                />
                                            }
                                        >
                                            <SlidersHorizontalIcon aria-hidden="true" />
                                        </Tooltip.Trigger>
                                        <Tooltip.Content>Edit</Tooltip.Content>
                                    </Tooltip.Root>
                                    <Tooltip.Root>
                                        <Tooltip.Trigger
                                            render={
                                                <Clickable.Button
                                                    variant="icon"
                                                    size="sm"
                                                    shape="square"
                                                    className="-me-2"
                                                    aria-label={`Remove ${label}`}
                                                    onClick={() =>
                                                        onRemove(item.id)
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
                                </GridLayout.Header>
                                <GridLayout.Content className="text-sm text-palette-accent/85">
                                    {field ? summary(field) : ""}
                                </GridLayout.Content>
                            </GridLayout.Item>
                        );
                    }}
                </GridLayout.Items>
                <GridLayout.Placeholder />
            </GridLayout.Root>
        </section>
    );
}

function summary(field: FormField): string {
    const parts = [FIELD_KINDS[field.kind].title];
    if (field.required) parts.push("required");
    if (FIELD_KINDS[field.kind].options)
        parts.push(
            `${field.options.length} option${field.options.length === 1 ? "" : "s"}`,
        );
    return parts.join(" · ");
}

// Says each step of a reorder in the form's words: a field's place is its
// position in the form, not a cell.
function Announcer({
    fields,
    onMessage,
}: {
    fields: Record<string, FormField>;
    onMessage: (message: string) => void;
}) {
    useGridLayoutEvents((event) => {
        const name = event.external
            ? `New ${FIELD_KINDS[event.data as FieldKind]?.title ?? "field"}`
            : fields[event.itemId]?.label || "Field";
        const position = `position ${Math.floor(event.item.y / FIELD_ROWS) + 1} of ${event.layout.length}`;
        const keyboard = event.source === "keyboard";
        if (event.type === "grab")
            onMessage(
                `${name} grabbed, ${position}. Up and down move it, Enter drops it, Escape puts it back.`,
            );
        else if (event.type === "cancel" || event.type === "drop-cancel")
            onMessage(`${name} put back.`);
        else if (event.type === "move" && keyboard && !event.refused)
            onMessage(`${name}, ${position}.`);
        else if (
            (event.type === "drop" || event.type === "drag-stop") &&
            !event.refused &&
            !event.outside
        )
            onMessage(`${name} dropped at ${position}.`);
    });
    return null;
}
