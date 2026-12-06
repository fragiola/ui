"use client";

import type { RefObject } from "react";
import { Clickable } from "#/atoms/clickable";
import { AlertDialog } from "#/ui/alert-dialog";

// The delete confirmation: the task's name, what goes with it (its links),
// Cancel and Delete. Controlled: the details drawer's Delete opens it. The
// focus goes to the block's title once the task is gone.
export function DeleteTaskDialog({
    open,
    name,
    onOpenChange,
    onConfirm,
    finalFocus,
}: {
    open: boolean;
    name: string;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    finalFocus: RefObject<HTMLElement | null>;
}) {
    return (
        <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
            <AlertDialog.Portal>
                <AlertDialog.Backdrop />
                <AlertDialog.Content finalFocus={finalFocus}>
                    <AlertDialog.Header>
                        <AlertDialog.Title>Delete {name}?</AlertDialog.Title>
                        <AlertDialog.Description>
                            The task and its links leave the roadmap. This
                            cannot be undone.
                        </AlertDialog.Description>
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Close
                            render={<Clickable.Button variant="outline" />}
                        >
                            Cancel
                        </AlertDialog.Close>
                        <Clickable.Button
                            className="palette-danger"
                            onClick={onConfirm}
                        >
                            Delete task
                        </Clickable.Button>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
