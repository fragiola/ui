"use client";

import {
    MoreHorizontalIcon,
    PencilIcon,
    PowerIcon,
    Trash2Icon,
} from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import type { User } from "#/blocks/data-01/data";
import { DropdownMenu } from "#/ui/dropdown-menu";
import { Tooltip } from "#/ui/tooltip";

// A row's actions: edit (the drawer), suspend or reactivate, and delete
// (its confirmation). The trigger is named after the row's user, so a
// screen reader hears whose actions they are. The owner cannot be
// suspended or deleted.
export function UserActions({
    user,
    onEdit,
    onDelete,
    onSuspend,
}: {
    user: User;
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    onSuspend: (user: User) => void;
}) {
    const owner = user.role === "Owner";
    return (
        <Tooltip.Root>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger
                    render={
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    variant="icon"
                                    shape="square"
                                    size="sm"
                                    aria-label={`Actions for ${user.name}`}
                                />
                            }
                        />
                    }
                >
                    <MoreHorizontalIcon />
                </DropdownMenu.Trigger>
                <DropdownMenu.Content align="end">
                    <DropdownMenu.Item onClick={() => onEdit(user)}>
                        <PencilIcon />
                        <span>Edit</span>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                        disabled={owner}
                        onClick={() => onSuspend(user)}
                    >
                        <PowerIcon />
                        <span>
                            {user.status === "Suspended"
                                ? "Reactivate"
                                : "Suspend"}
                        </span>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item
                        disabled={owner}
                        className="palette-danger"
                        onClick={() => onDelete(user)}
                    >
                        <Trash2Icon />
                        <span>Delete</span>
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Root>
            <Tooltip.Content>Actions</Tooltip.Content>
        </Tooltip.Root>
    );
}
