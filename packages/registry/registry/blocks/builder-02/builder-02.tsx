"use client";

import {
    type DropDetails,
    type Layout,
    useGridLayoutRef,
} from "@fragiola/grid-layout-react";
import { useId, useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { FieldPalette } from "#/blocks/builder-02/components/field-palette";
import { FieldProperties } from "#/blocks/builder-02/components/field-properties";
import { FormCanvas } from "#/blocks/builder-02/components/form-canvas";
import { FormPreview } from "#/blocks/builder-02/components/form-preview";
import { SchemaDialog } from "#/blocks/builder-02/components/schema-dialog";
import { useWide } from "#/blocks/builder-02/components/use-wide";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    type FormField,
    newField,
    START_FIELDS,
    START_LAYOUT,
} from "#/blocks/builder-02/data";
import { cn } from "#/lib/cn";
import { Splitter } from "#/ui/splitter";
import { Tabs } from "#/ui/tabs";
import { Toast } from "#/ui/toast";

// Builder 02 — a form the user assembles: a palette of fields to add to a
// one-column Grid Layout canvas and reorder (by drag or keyboard), a
// properties panel beside it in a Splitter for the selected field's label,
// placeholder, required and options, a preview tab with the working form,
// and the schema as JSON in a dialog. Below 900px of its own width the
// palette, the canvas and the properties stack in one scrolling column.
//
// The block owns the form: the fields by id, and their order as the
// canvas's layout (controlled). Saving the schema is the app's.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Builder02({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <FormBuilder className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

function FormBuilder({ className }: { className?: string }) {
    const gridLayoutRef = useGridLayoutRef();
    const [root, wide] = useWide<HTMLDivElement>(900);
    const canvas = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const hintId = useId();
    const [fields, setFields] =
        useState<Record<string, FormField>>(START_FIELDS);
    const [layout, setLayout] = useState<Layout>(START_LAYOUT);
    const [selectedId, setSelectedId] = useState<string>();
    const [next, setNext] = useState(Object.keys(START_FIELDS).length + 1);
    const [message, setMessage] = useState("");

    const ordered = [...layout]
        .sort((a, b) => a.y - b.y)
        .flatMap((item) =>
            fields[item.id] ? [fields[item.id] as FormField] : [],
        );
    const nextId = `field-${next}`;

    const created = (id: string, kind: FieldKind) => {
        setFields((all) => ({ ...all, [id]: newField(id, kind) }));
        setSelectedId(id);
        setNext((n) => n + 1);
        setMessage(
            `${FIELD_KINDS[kind].title} field added. Its properties are open.`,
        );
    };
    const drop = ({ item, data }: DropDetails) =>
        created(item.id, data as FieldKind);
    const append = (kind: FieldKind) => {
        const bottom = Math.max(0, ...layout.map((item) => item.y + item.h));
        setLayout([
            ...layout,
            { id: nextId, x: 0, y: bottom, w: 1, h: FIELD_ROWS },
        ]);
        created(nextId, kind);
    };
    const remove = (id: string) => {
        const label = fields[id]?.label || "Field";
        setLayout(layout.filter((item) => item.id !== id));
        setFields(({ [id]: _removed, ...rest }) => rest);
        if (selectedId === id) setSelectedId(undefined);
        setMessage(`${label} removed.`);
        // The focus was on a button of the removed field: it goes to the
        // first card's handle, so the keyboard stays on the canvas.
        requestAnimationFrame(() => {
            const handle = canvas.current?.querySelector<HTMLElement>(
                "[data-grid-layout-part=drag-handle]",
            );
            // No card left: back to the first drag source.
            const source =
                canvas.current?.ownerDocument.querySelector<HTMLElement>(
                    "[data-slot=grid-layout-drag-source]",
                );
            (handle ?? source)?.focus();
        });
    };
    // Editing a field moves the focus to its label in the properties panel
    // (below the canvas on a phone, scrolled to).
    const select = (id: string | undefined) => {
        setSelectedId(id);
        if (!id) return;
        requestAnimationFrame(() =>
            panel.current?.querySelector<HTMLElement>("input")?.focus(),
        );
    };
    const update = (field: FormField) =>
        setFields((all) => ({ ...all, [field.id]: field }));

    const palette = (
        <FieldPalette
            gridLayoutRef={gridLayoutRef}
            nextId={nextId}
            onAppend={append}
            hintId={hintId}
        />
    );
    const formCanvas = (
        <div ref={canvas}>
            <FormCanvas
                gridLayoutRef={gridLayoutRef}
                layout={layout}
                onLayoutChange={setLayout}
                fields={fields}
                selectedId={selectedId}
                onSelect={select}
                onRemove={remove}
                onDrop={drop}
                onMessage={setMessage}
                hintId={hintId}
            />
        </div>
    );
    const properties = (
        <div ref={panel}>
            <FieldProperties
                field={selectedId ? fields[selectedId] : undefined}
                onChange={update}
                onRemove={remove}
            />
        </div>
    );

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <Tabs.Root
                defaultValue="build"
                className="flex min-h-0 flex-1 flex-col gap-0"
            >
                <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
                    <div className="flex min-w-0 flex-1 basis-48 flex-col">
                        <Text.Heading className="text-lg">
                            Form builder
                        </Text.Heading>
                        <p
                            role="status"
                            className="min-h-5 text-sm text-palette-accent/85"
                        >
                            {message}
                        </p>
                    </div>
                    <Tabs.List aria-label="Builder views">
                        <Tabs.Tab value="build">Build</Tabs.Tab>
                        <Tabs.Tab value="preview">Preview</Tabs.Tab>
                        <Tabs.Indicator />
                    </Tabs.List>
                    <SchemaDialog fields={ordered} />
                </header>
                <Tabs.Panel value="build" className="min-h-0 flex-1">
                    {wide ? (
                        <div className="flex h-full min-h-0">
                            <div className="w-60 shrink-0 overflow-auto border-e border-palette-line">
                                {palette}
                            </div>
                            <Splitter.Template.Simple className="h-full min-w-0 flex-1">
                                <Splitter.Panel id="canvas" minSize="40%">
                                    <div className="h-full overflow-auto">
                                        {formCanvas}
                                    </div>
                                </Splitter.Panel>
                                <Splitter.Panel
                                    id="properties"
                                    defaultSize="38%"
                                    minSize="28%"
                                >
                                    <div className="h-full overflow-auto">
                                        {properties}
                                    </div>
                                </Splitter.Panel>
                            </Splitter.Template.Simple>
                        </div>
                    ) : (
                        <div className="flex h-full flex-col overflow-auto">
                            <div className="border-b border-palette-line">
                                {palette}
                            </div>
                            {formCanvas}
                            <div className="border-t border-palette-line">
                                {properties}
                            </div>
                        </div>
                    )}
                </Tabs.Panel>
                <Tabs.Panel
                    value="preview"
                    className="min-h-0 flex-1 overflow-auto p-4"
                >
                    <FormPreview fields={ordered} />
                </Tabs.Panel>
            </Tabs.Root>
        </div>
    );
}
