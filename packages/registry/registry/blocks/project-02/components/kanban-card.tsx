"use client";

import type { SortEndEvent, SortEvent } from "@fragiola/dnd-react/sortable";
import { CalendarIcon } from "lucide-react";
import { Badge } from "#/atoms/badge";
import { CardMenu } from "#/blocks/project-02/components/card-menu";
import {
    type Card,
    COLUMN_IDS,
    type ColumnId,
    daysFromToday,
    formatDue,
    labelPalette,
    personOf,
} from "#/blocks/project-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";
import { Dnd } from "#/ui/dnd";
import { Tooltip } from "#/ui/tooltip";

/** What a card's drag tells the board. */
export type SortHandlers = {
    onSortStart: (event: SortEvent<"sort-start">) => void;
    onSortOver: (event: SortEvent<"sort-over">) => void;
    onSortEnd: (event: SortEndEvent) => void;
};

/** What a card's menu and title do. */
export type CardActions = {
    onOpen: (card: Card) => void;
    onMove: (card: Card, to: ColumnId) => void;
    onDuplicate: (card: Card) => void;
    onDelete: (card: Card) => void;
};

// A card of the board: its labels, its title (a button that opens the card
// dialog), its due date and the people on it (their names in tooltips),
// and its actions menu. The whole card drags, from anywhere but its
// buttons: a press, or Space or Enter while it has the focus, then the
// arrows (slot by slot, and on into the next column). The board's columns
// scroll, so the card stays in place as a dimmed placeholder while a
// DragOverlay carries a copy above them (`translate={false}`).
export function KanbanCard({
    card,
    index,
    column,
    hintId,
    sort,
    actions,
}: {
    card: Card;
    index: number;
    column: ColumnId;
    /** the element that says how to drag a card */
    hintId: string;
    sort: SortHandlers;
    actions: CardActions;
}) {
    const due = card.due;
    const late = due !== null && column !== "done" && daysFromToday(due) < 0;
    const soon =
        due !== null && column !== "done" && !late && daysFromToday(due) <= 1;
    return (
        <Dnd.Sortable
            id={card.id}
            index={index}
            group={column}
            accepts={COLUMN_IDS}
            translate={false}
            describedBy={hintId}
            {...sort}
        >
            <Dnd.Item
                role="listitem"
                aria-label={card.title}
                data-card={card.id}
                className="flex-col items-stretch gap-2 p-3"
            >
                <div className="flex items-start gap-2">
                    <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                        {card.labels.map((label) => (
                            <Badge key={label} className={labelPalette(label)}>
                                {label}
                            </Badge>
                        ))}
                    </div>
                    <CardMenu
                        card={card}
                        column={column}
                        onOpen={() => actions.onOpen(card)}
                        onMove={(to) => actions.onMove(card, to)}
                        onDuplicate={() => actions.onDuplicate(card)}
                        onDelete={() => actions.onDelete(card)}
                    />
                </div>
                <button
                    type="button"
                    className={cn(
                        foundation.focus(),
                        "rounded-sm text-start text-sm font-medium hover:underline",
                    )}
                    onClick={() => actions.onOpen(card)}
                >
                    {card.title}
                </button>
                <div className="flex min-h-6 items-center justify-between gap-2">
                    {due ? (
                        <span
                            className={cn(
                                "inline-flex items-center gap-1 text-xs",
                                late || soon
                                    ? "palette-danger font-medium text-palette-accent"
                                    : "text-palette-accent/85",
                            )}
                        >
                            <CalendarIcon
                                aria-hidden="true"
                                className="size-icon-xs"
                            />
                            {late
                                ? `Overdue, ${formatDue(due)}`
                                : `Due ${formatDue(due)}`}
                        </span>
                    ) : (
                        <span className="text-xs text-palette-accent/85">
                            No due date
                        </span>
                    )}
                    <div className="flex -space-x-1.5">
                        {card.assignees.map((id) => {
                            const person = personOf(id);
                            if (!person) return null;
                            return (
                                <Tooltip.Root key={id}>
                                    <Tooltip.Trigger
                                        render={
                                            <span
                                                role="img"
                                                aria-label={person.name}
                                            />
                                        }
                                    >
                                        <Avatar.Root className="size-6 ring-2 ring-palette-base">
                                            <Avatar.Fallback className="text-[0.625rem]">
                                                {person.initials}
                                            </Avatar.Fallback>
                                        </Avatar.Root>
                                    </Tooltip.Trigger>
                                    <Tooltip.Content>
                                        {person.name}
                                    </Tooltip.Content>
                                </Tooltip.Root>
                            );
                        })}
                    </div>
                </div>
            </Dnd.Item>
        </Dnd.Sortable>
    );
}
