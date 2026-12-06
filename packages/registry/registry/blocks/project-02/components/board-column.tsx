"use client";

import { PlusIcon } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import {
    type CardActions,
    KanbanCard,
    type SortHandlers,
} from "#/blocks/project-02/components/kanban-card";
import { type Card, COLUMN_IDS, type COLUMNS } from "#/blocks/project-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Dnd } from "#/ui/dnd";
import { Field } from "#/ui/field";

// A column of the board: its name, how many cards it holds (against its
// work-in-progress limit, danger past it), its cards in a list that
// scrolls, sorted and taking cards from every other column, and at its
// foot a way to add a card: a title typed in place (Enter adds it, Escape
// puts the button back). An empty column, or one the filters empty, keeps a
// drop area.
export function BoardColumn({
    column,
    cards,
    total,
    filtered,
    hintId,
    sort,
    actions,
    onAdd,
}: {
    column: (typeof COLUMNS)[number];
    /** the cards the filters let through */
    cards: readonly Card[];
    /** every card of the column */
    total: number;
    filtered: boolean;
    hintId: string;
    sort: SortHandlers;
    actions: CardActions;
    onAdd: (title: string) => void;
}) {
    const headingId = useId();
    const [adding, setAdding] = useState(false);
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");
    const addButton = useRef<HTMLButtonElement>(null);
    const over = column.limit !== undefined && total > column.limit;

    const close = () => {
        setAdding(false);
        setTitle("");
        setError("");
        requestAnimationFrame(() => addButton.current?.focus());
    };

    function add(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!title.trim()) {
            setError("Give the card a title.");
            return;
        }
        onAdd(title.trim());
        setTitle("");
        setError("");
    }

    return (
        <section
            aria-labelledby={headingId}
            className={cn(
                foundation.panel(),
                "flex min-h-0 w-[min(18rem,calc(100cqw-3rem))] shrink-0 snap-start flex-col gap-2 p-2 @5xl:w-auto @5xl:min-w-0 @5xl:flex-1",
            )}
        >
            <header className="flex items-center gap-2 px-1 pt-1">
                <h2 id={headingId} className="text-sm font-semibold">
                    {column.name}
                </h2>
                <span className="text-sm text-palette-accent/85">
                    {filtered ? `${cards.length} of ${total}` : total}
                </span>
                {column.limit !== undefined && (
                    <Badge
                        variant="outline"
                        className={cn("ms-auto", over && "palette-danger")}
                        title={`Work in progress limit: ${column.limit}`}
                    >
                        {over ? "Over limit" : "Limit"} {total}/{column.limit}
                    </Badge>
                )}
            </header>
            <Dnd.SortableGroup group={column.id} accepts={COLUMN_IDS}>
                <Dnd.List
                    role="list"
                    aria-labelledby={headingId}
                    className="min-h-16 flex-1 overflow-y-auto rounded-lg p-1"
                >
                    {cards.map((card, index) => (
                        <KanbanCard
                            key={card.id}
                            card={card}
                            index={index}
                            column={column.id}
                            hintId={hintId}
                            sort={sort}
                            actions={actions}
                        />
                    ))}
                </Dnd.List>
            </Dnd.SortableGroup>
            {adding ? (
                <form
                    aria-label={`Add a card to ${column.name}`}
                    className="flex flex-col gap-2 px-1"
                    onSubmit={add}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") close();
                    }}
                >
                    <Field.Root invalid={Boolean(error)}>
                        <Field.Label className="sr-only">
                            Card title
                        </Field.Label>
                        <Field.Row>
                            <Field.Body>
                                <Input
                                    autoFocus
                                    name="title"
                                    autoComplete="off"
                                    placeholder="What needs doing?"
                                    value={title}
                                    onChange={(event) => {
                                        setTitle(event.target.value);
                                        setError("");
                                    }}
                                />
                            </Field.Body>
                        </Field.Row>
                        {error && <Field.Error match>{error}</Field.Error>}
                    </Field.Root>
                    <div className="flex gap-2">
                        <Clickable.Button
                            type="submit"
                            size="sm"
                            className="palette-neutral"
                        >
                            Add card
                        </Clickable.Button>
                        <Clickable.Button
                            variant="ghost"
                            size="sm"
                            onClick={close}
                        >
                            Cancel
                        </Clickable.Button>
                    </div>
                </form>
            ) : (
                <Clickable.Button
                    ref={addButton}
                    variant="ghost"
                    size="sm"
                    className="justify-start"
                    onClick={() => setAdding(true)}
                >
                    <PlusIcon aria-hidden="true" />
                    Add a card
                </Clickable.Button>
            )}
        </section>
    );
}
