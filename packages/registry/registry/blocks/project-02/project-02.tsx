"use client";

import type { SortEndEvent, SortEvent } from "@fragiola/dnd-react/sortable";
import { CircleCheckIcon, Trash2Icon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { BoardColumn } from "#/blocks/project-02/components/board-column";
import { BoardFilters } from "#/blocks/project-02/components/board-filters";
import { CardDialog } from "#/blocks/project-02/components/card-dialog";
import type {
    CardActions,
    SortHandlers,
} from "#/blocks/project-02/components/kanban-card";
import {
    type Board,
    type Card,
    COLUMNS,
    type ColumnId,
    columnName,
    daysFromToday,
    findCard,
    matches,
    moveCard,
    NO_FILTERS,
    newCard,
    newCardId,
    START,
} from "#/blocks/project-02/data";
import { cn } from "#/lib/cn";
import { Dnd } from "#/ui/dnd";
import { Toast, type ToastData } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// Project 02 — a sprint's Kanban board on DnD: four columns (Backlog, In
// progress, Review, Done), each with its count and, where the team keeps
// one, its work-in-progress limit (danger past it). Cards sort within a
// column and move across columns by pointer and keyboard (Space or Enter
// picks a card up, the arrows move it slot by slot and on into the next
// column, Space or Enter drops it, Escape puts it back), and every step is
// said in the status line. A card shows its labels, its title, its due date
// and its people; its menu moves it, duplicates it or deletes it (with an
// undo), and its title opens a dialog to edit it. A search and the people
// filter the cards, and a column's foot adds one in place. Narrower than
// 64rem (the block's own width) the columns scroll sideways inside the
// board, one column at a time on a phone.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Project02({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <Tooltip.Provider>
                <SprintBoard className={className} />
            </Tooltip.Provider>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

const where = (column: ColumnId, index: number, count: number) =>
    `${columnName(column)}, ${index + 1} of ${count}`;

function SprintBoard({ className }: { className?: string | undefined }) {
    const toasts = Toast.useToastManager<ToastData>();
    const hintId = useId();
    const title = useRef<HTMLHeadingElement>(null);
    const root = useRef<HTMLDivElement>(null);
    const [board, setBoard] = useState<Board>(START);
    const [filters, setFilters] = useState(NO_FILTERS);
    const [message, setMessage] = useState("");
    // The dialog: the card edited, kept while it closes.
    const [editing, setEditing] = useState<Card | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const filtered = filters.query.trim() !== "" || filters.people.length > 0;
    const shown = (column: ColumnId) =>
        board[column].filter((card) => matches(card, filters));
    const all = COLUMNS.flatMap((column) => board[column.id]);
    const late = COLUMNS.filter((column) => column.id !== "done")
        .flatMap((column) => board[column.id])
        .filter((card) => card.due && daysFromToday(card.due) < 0).length;

    const titleOf = (id: string | number) =>
        findCard(board, String(id))?.card?.title ?? String(id);

    // The focus follows a card the keyboard or a menu moved: its element is
    // a new one in its new column.
    const focusCard = (id: string) =>
        requestAnimationFrame(() =>
            root.current
                ?.querySelector<HTMLElement>(`[data-card="${id}"]`)
                ?.focus(),
        );

    const notify = (heading: string, description: string, undo?: Board) =>
        toasts.add({
            title: heading,
            description,
            data: undo
                ? {
                      icon: <Trash2Icon />,
                      action: {
                          label: "Undo",
                          onClick: () => {
                              setBoard(undo);
                              setMessage("The card is back.");
                          },
                      },
                  }
                : { icon: <CircleCheckIcon />, palette: "palette-green" },
        });

    const sort: SortHandlers = {
        onSortStart: (event: SortEvent<"sort-start">) => {
            if (event.input !== "keyboard") return;
            const { group, index } = event.from;
            setMessage(
                `${titleOf(event.id)} picked up: ${where(group as ColumnId, index, shown(group as ColumnId).length)}. The arrows move it, Space or Enter drops it, Escape puts it back.`,
            );
        },
        onSortOver: (event: SortEvent<"sort-over">) => {
            if (event.input !== "keyboard") return;
            const column = event.to.group as ColumnId;
            const count =
                shown(column).length + (column === event.from.group ? 0 : 1);
            setMessage(
                `${titleOf(event.id)}: ${where(column, event.to.index, count)}.`,
            );
        },
        onSortEnd: (event: SortEndEvent) => {
            const id = String(event.id);
            const name = titleOf(id);
            if (event.canceled) {
                setMessage(`${name} put back.`);
                return;
            }
            const column = event.to.group as ColumnId;
            const moved =
                event.from.group !== column ||
                event.from.index !== event.to.index;
            if (!moved) {
                setMessage(`${name} dropped where it was.`);
                return;
            }
            setBoard((now) =>
                moveCard(now, id, column, event.to.index, shown(column)),
            );
            setMessage(
                event.from.group === column
                    ? `${name} moved to place ${event.to.index + 1} in ${columnName(column)}.`
                    : `${name} moved to ${columnName(column)}.`,
            );
            if (event.input === "keyboard") focusCard(id);
        },
    };

    const actions: CardActions = {
        onOpen: (card) => {
            setEditing(card);
            setDialogOpen(true);
        },
        onMove: (card, to) => {
            setBoard((now) => moveCard(now, card.id, to, Infinity, []));
            setMessage(`${card.title} moved to ${columnName(to)}.`);
            focusCard(card.id);
        },
        onDuplicate: (card) => {
            const copy = {
                ...card,
                id: newCardId(),
                title: `${card.title} (copy)`,
            };
            setBoard((now) => {
                const from = findCard(now, card.id);
                if (!from) return now;
                const cards = [...now[from.column]];
                cards.splice(from.index + 1, 0, copy);
                return { ...now, [from.column]: cards };
            });
            setMessage(`${card.title} duplicated.`);
            focusCard(copy.id);
        },
        onDelete: (card) => {
            const before = board;
            setBoard((now) => {
                const from = findCard(now, card.id);
                if (!from) return now;
                return {
                    ...now,
                    [from.column]: now[from.column].filter(
                        (each) => each.id !== card.id,
                    ),
                };
            });
            setMessage(`${card.title} deleted.`);
            notify("Card deleted", `${card.title} left the board.`, before);
            // What opened the menu is gone: the focus goes to the title.
            requestAnimationFrame(() => title.current?.focus());
        },
    };

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
                className,
            )}
        >
            <header className="flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
                <div className="flex flex-col gap-1">
                    <Text.Heading
                        ref={title}
                        tabIndex={-1}
                        className="outline-none"
                    >
                        Sprint 14
                    </Text.Heading>
                    <p className="text-sm text-palette-accent/85">
                        Mobile app, {all.length} cards
                        {late > 0 ? `, ${late} overdue` : ""}.
                    </p>
                </div>
                <BoardFilters filters={filters} onChange={setFilters} />
            </header>
            <p id={hintId} className="sr-only">
                Space or Enter picks a card up, the arrows move it through the
                columns, Space or Enter drops it, Escape puts it back.
            </p>
            <div className="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto @5xl:snap-none">
                {COLUMNS.map((column) => (
                    <BoardColumn
                        key={column.id}
                        column={column}
                        cards={shown(column.id)}
                        total={board[column.id].length}
                        filtered={filtered}
                        hintId={hintId}
                        sort={sort}
                        actions={actions}
                        onAdd={(text) => {
                            const card = newCard(text);
                            setBoard((now) => ({
                                ...now,
                                [column.id]: [...now[column.id], card],
                            }));
                            setMessage(`${text} added to ${column.name}.`);
                        }}
                    />
                ))}
            </div>
            <p role="status" className="min-h-5 text-sm text-palette-accent/85">
                {message}
            </p>
            <Dnd.DragOverlay>
                {(operation) => titleOf(operation.source.id)}
            </Dnd.DragOverlay>
            <CardDialog
                open={dialogOpen}
                card={editing}
                onOpenChange={setDialogOpen}
                onSave={(card) => {
                    setBoard((now) => {
                        const from = findCard(now, card.id);
                        if (!from) return now;
                        return {
                            ...now,
                            [from.column]: now[from.column].map((each) =>
                                each.id === card.id ? card : each,
                            ),
                        };
                    });
                    setDialogOpen(false);
                    setMessage(`${card.title} saved.`);
                    notify("Card saved", `${card.title} was updated.`);
                }}
            />
        </div>
    );
}
