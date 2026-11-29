"use client";

import { PowerIcon, Trash2Icon, XIcon } from "lucide-react";
import { Toolbar } from "#/ui/toolbar";

// What the selected rows can do together: suspend them, delete them (the
// confirmation) or clear the selection; the owner is left out of both. Shown only while rows are
// selected; the count is a polite live region, so a screen reader hears
// the selection grow.
export function BulkActions({
    count,
    disabled,
    onSuspend,
    onDelete,
    onClear,
}: {
    count: number;
    /** nothing selected can be changed (only the owner) */
    disabled: boolean;
    onSuspend: () => void;
    onDelete: () => void;
    onClear: () => void;
}) {
    return (
        <Toolbar.Root
            aria-label="Selected users"
            className="palette-raised w-full flex-wrap"
        >
            <span
                aria-live="polite"
                className="px-2 text-sm font-medium tabular-nums"
            >
                {count} selected
            </span>
            <Toolbar.Separator />
            <Toolbar.Button disabled={disabled} onClick={onSuspend}>
                <PowerIcon />
                Suspend
            </Toolbar.Button>
            <Toolbar.Button
                className="palette-danger"
                disabled={disabled}
                onClick={onDelete}
            >
                <Trash2Icon />
                Delete
            </Toolbar.Button>
            <Toolbar.Button className="ms-auto" onClick={onClear}>
                <XIcon />
                Clear selection
            </Toolbar.Button>
        </Toolbar.Root>
    );
}
