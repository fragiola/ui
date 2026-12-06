"use client";

import { type RefObject, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import type { User } from "#/blocks/data-01/data";
import { AlertDialog } from "#/ui/alert-dialog";
import { Spinner } from "#/ui/spinner";

// The delete confirmation: who is removed (one name, or how many), Cancel
// and Delete. `onConfirm` runs the removal; the dialog closes when it is
// done. Controlled: a row's Delete and the bulk bar's open it with their
// users.
export function DeleteDialog({
    open,
    users,
    onOpenChange,
    onConfirm,
    finalFocus,
}: {
    open: boolean;
    users: readonly User[];
    onOpenChange: (open: boolean) => void;
    onConfirm: () => Promise<void>;
    /** where the focus goes on close, when the opener is gone */
    finalFocus?: RefObject<HTMLElement | null> | undefined;
}) {
    const [pending, setPending] = useState(false);
    const one = users.length === 1 ? users[0] : undefined;
    return (
        <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
            <AlertDialog.Portal>
                <AlertDialog.Backdrop />
                <AlertDialog.Content finalFocus={finalFocus}>
                    <AlertDialog.Header>
                        <AlertDialog.Title>
                            {one
                                ? `Delete ${one.name}?`
                                : `Delete ${users.length} users?`}
                        </AlertDialog.Title>
                        <AlertDialog.Description>
                            {one
                                ? `${one.email} loses access to the workspace at once. This cannot be undone.`
                                : "They lose access to the workspace at once. This cannot be undone."}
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
                            disabled={pending}
                            onClick={async () => {
                                setPending(true);
                                try {
                                    await onConfirm();
                                } finally {
                                    setPending(false);
                                }
                            }}
                        >
                            {pending && <Spinner aria-hidden />}
                            {pending ? "Deleting…" : "Delete"}
                        </Clickable.Button>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
