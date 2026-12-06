"use client";

import {
    ArrowRightIcon,
    CopyIcon,
    MoreHorizontalIcon,
    PencilIcon,
    Trash2Icon,
} from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { type Card, COLUMNS, type ColumnId } from "#/blocks/project-02/data";
import { DropdownMenu } from "#/ui/dropdown-menu";

// A card's actions: open it, move it to another column (the way to move
// without dragging), duplicate it, delete it. The trigger is named after
// the card, so a screen reader hears whose actions they are.
export function CardMenu({
    card,
    column,
    onOpen,
    onMove,
    onDuplicate,
    onDelete,
}: {
    card: Card;
    column: ColumnId;
    onOpen: () => void;
    onMove: (to: ColumnId) => void;
    onDuplicate: () => void;
    onDelete: () => void;
}) {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger
                render={
                    <Clickable.Button
                        variant="icon"
                        shape="square"
                        size="sm"
                        className="-me-1.5 -mt-1"
                        aria-label={`Actions for ${card.title}`}
                    />
                }
            >
                <MoreHorizontalIcon />
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end">
                <DropdownMenu.Item onClick={onOpen}>
                    <PencilIcon />
                    <span>Edit</span>
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <DropdownMenu.Group>
                    <DropdownMenu.Label>Move to</DropdownMenu.Label>
                    {COLUMNS.filter((each) => each.id !== column).map(
                        (each) => (
                            <DropdownMenu.Item
                                key={each.id}
                                onClick={() => onMove(each.id)}
                            >
                                <ArrowRightIcon className="rtl:-scale-x-100" />
                                <span>{each.name}</span>
                            </DropdownMenu.Item>
                        ),
                    )}
                </DropdownMenu.Group>
                <DropdownMenu.Separator />
                <DropdownMenu.Item onClick={onDuplicate}>
                    <CopyIcon />
                    <span>Duplicate</span>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                    className="palette-danger"
                    onClick={onDelete}
                >
                    <Trash2Icon />
                    <span>Delete</span>
                </DropdownMenu.Item>
            </DropdownMenu.Content>
        </DropdownMenu.Root>
    );
}
