"use client";

import type { RefObject } from "react";
import { Clickable } from "#/atoms/clickable";
import { AlertDialog } from "#/ui/alert-dialog";

/** What a deletion removes: the one occurrence, or the whole event. */
export type DeleteScope = "this" | "all";

// The delete confirmation: the event's title, Cancel and Delete. A
// recurring event offers both scopes: this occurrence alone, or every one.
// Controlled: the event dialog's Delete opens it.
export function DeleteEventDialog({
    open,
    title,
    recurring,
    onOpenChange,
    onConfirm,
    finalFocus,
}: {
    open: boolean;
    title: string;
    recurring: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: (scope: DeleteScope) => void;
    /** where the focus goes on close: what opened it is gone */
    finalFocus?: RefObject<HTMLElement | null> | undefined;
}) {
    return (
        <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
            <AlertDialog.Portal>
                <AlertDialog.Backdrop />
                <AlertDialog.Content finalFocus={finalFocus}>
                    <AlertDialog.Header>
                        <AlertDialog.Title>Delete “{title}”?</AlertDialog.Title>
                        <AlertDialog.Description>
                            {recurring
                                ? "This event repeats. Delete this one only, or every event of the series."
                                : "It is removed from the team's calendar for everyone."}
                        </AlertDialog.Description>
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Close
                            render={<Clickable.Button variant="outline" />}
                        >
                            Cancel
                        </AlertDialog.Close>
                        {recurring && (
                            <Clickable.Button
                                variant="outline"
                                className="palette-danger"
                                onClick={() => onConfirm("this")}
                            >
                                Delete this event
                            </Clickable.Button>
                        )}
                        <Clickable.Button
                            className="palette-danger"
                            onClick={() => onConfirm("all")}
                        >
                            {recurring ? "Delete all events" : "Delete"}
                        </Clickable.Button>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
