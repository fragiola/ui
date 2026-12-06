"use client";

import { SearchXIcon } from "lucide-react";
import { type Ref, useId, useState } from "react";
import { iconOf, StepIcon } from "#/blocks/builder-04/components/step-icon";
import { STEP_DRAG_TYPE } from "#/blocks/builder-04/components/workflow-canvas";
import {
    KIND_ORDER,
    KINDS,
    STEP_TEMPLATES,
    type StepTemplate,
} from "#/blocks/builder-04/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { Kbd } from "#/ui/kbd";
import { SearchField } from "#/ui/search-field";

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    "flex w-full cursor-grab items-center gap-3 rounded-md px-2 py-1.5 text-start text-sm transition-colors duration-150 active:cursor-grabbing",
);

// The steps to add, by kind, with a search over their names, what they do
// and their kind. Each is a button: a press (or Enter) adds the step in the
// middle of the canvas's view, and a drag drops it where it is let go.
export function StepPalette({
    onAdd,
    searchRef,
}: {
    onAdd: (template: StepTemplate) => void;
    searchRef?: Ref<HTMLInputElement>;
}) {
    const titleId = useId();
    const hintId = useId();
    const [query, setQuery] = useState("");
    const words = query.trim().toLowerCase();
    const shown = STEP_TEMPLATES.filter((template) =>
        `${template.title} ${template.description} ${KINDS[template.kind].title}`
            .toLowerCase()
            .includes(words),
    );
    return (
        <aside aria-labelledby={titleId} className="flex flex-col gap-3 p-4">
            <h2 id={titleId} className="text-sm font-medium">
                Steps
            </h2>
            <Field.Row>
                <SearchField.Root value={query} onValueChange={setQuery}>
                    <SearchField.Icon />
                    <SearchField.Input
                        ref={searchRef}
                        aria-label="Search steps"
                        placeholder="Search steps…"
                    />
                    <SearchField.ClearButton aria-label="Clear search" />
                </SearchField.Root>
            </Field.Row>
            {shown.length === 0 ? (
                <Empty.Root>
                    <Empty.Header>
                        <Empty.Icon>
                            <SearchXIcon aria-hidden="true" />
                        </Empty.Icon>
                        <Empty.Title>No step matches</Empty.Title>
                        <Empty.Description>
                            Try a trigger, an action, a condition or a delay.
                        </Empty.Description>
                    </Empty.Header>
                </Empty.Root>
            ) : (
                KIND_ORDER.map((kind) => {
                    const group = shown.filter((t) => t.kind === kind);
                    if (group.length === 0) return null;
                    const groupId = `${titleId}-${kind}`;
                    return (
                        <section
                            key={kind}
                            aria-labelledby={groupId}
                            className="flex flex-col gap-1"
                        >
                            <h3
                                id={groupId}
                                className="px-2 text-xs font-medium text-palette-accent/85"
                            >
                                {KINDS[kind].group}
                            </h3>
                            <ul className="flex flex-col gap-0.5">
                                {group.map((template) => (
                                    <li key={template.id}>
                                        <button
                                            type="button"
                                            draggable
                                            aria-describedby={hintId}
                                            className={item}
                                            onClick={() => onAdd(template)}
                                            onDragStart={(event) => {
                                                event.dataTransfer.setData(
                                                    STEP_DRAG_TYPE,
                                                    template.id,
                                                );
                                                event.dataTransfer.effectAllowed =
                                                    "copy";
                                            }}
                                        >
                                            <StepIcon
                                                kind={template.kind}
                                                icon={iconOf(template)}
                                            />
                                            <span className="flex min-w-0 flex-col">
                                                <span className="font-medium">
                                                    {template.title}
                                                </span>
                                                <span className="text-xs text-palette-accent/85">
                                                    {template.description}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    );
                })
            )}
            <p id={hintId} className="text-xs text-palette-accent/85">
                Press a step to add it to the canvas, or drag it into place. On
                the canvas, <Kbd>Tab</Kbd> walks the steps, the arrows move one
                and <Kbd>Delete</Kbd> removes it; <Kbd>Enter</Kbd> on a handle
                starts a connection.
            </p>
        </aside>
    );
}
