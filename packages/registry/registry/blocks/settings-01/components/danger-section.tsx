"use client";

import { CircleCheckIcon } from "lucide-react";
import { useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import { DELETE_PHRASE, deleteAccount } from "#/blocks/settings-01/data";
import { AlertDialog } from "#/ui/alert-dialog";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// The danger zone: deleting the account, behind a confirmation that asks
// for a phrase to be typed. Delete is enabled once it matches; it waits on
// `deleteAccount`, closes the dialog and ends in a toast.
export function DangerSection() {
    const toasts = Toast.useToastManager<ToastData>();
    const [open, setOpen] = useState(false);
    const [phrase, setPhrase] = useState("");
    const [pending, setPending] = useState(false);
    const confirmed = phrase.trim().toLowerCase() === DELETE_PHRASE;

    async function remove() {
        setPending(true);
        try {
            await deleteAccount();
        } finally {
            setPending(false);
        }
        setOpen(false);
        toasts.add({
            title: "Account scheduled for deletion",
            description: "It is removed in 30 days; sign in to cancel.",
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <SettingsSection
            id="danger"
            title="Danger zone"
            description="Changes here cannot be undone."
        >
            <Card.Root>
                <Card.Header>
                    <Card.Title>Delete account</Card.Title>
                    <Card.Description>
                        Removes your profile, your documents and your access to
                        every workspace.
                    </Card.Description>
                </Card.Header>
                <Card.Footer>
                    <AlertDialog.Root
                        open={open}
                        onOpenChange={(next) => {
                            setOpen(next);
                            if (next) setPhrase("");
                        }}
                    >
                        <AlertDialog.Trigger
                            render={
                                <Clickable.Button className="palette-danger" />
                            }
                        >
                            Delete account
                        </AlertDialog.Trigger>
                        <AlertDialog.Portal>
                            <AlertDialog.Backdrop />
                            <AlertDialog.Content>
                                <AlertDialog.Header>
                                    <AlertDialog.Title>
                                        Delete your account?
                                    </AlertDialog.Title>
                                    <AlertDialog.Description>
                                        Type “{DELETE_PHRASE}” to confirm. This
                                        cannot be undone.
                                    </AlertDialog.Description>
                                </AlertDialog.Header>
                                <Field.Root>
                                    <Field.Label>Confirmation</Field.Label>
                                    <Field.Row>
                                        <Field.Body>
                                            <Input
                                                autoComplete="off"
                                                value={phrase}
                                                placeholder={DELETE_PHRASE}
                                                onChange={(event) =>
                                                    setPhrase(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </Field.Body>
                                    </Field.Row>
                                </Field.Root>
                                <AlertDialog.Footer>
                                    <AlertDialog.Close
                                        render={
                                            <Clickable.Button variant="outline" />
                                        }
                                    >
                                        Cancel
                                    </AlertDialog.Close>
                                    <Clickable.Button
                                        className="palette-danger"
                                        disabled={!confirmed || pending}
                                        onClick={remove}
                                    >
                                        {pending && <Spinner aria-hidden />}
                                        {pending
                                            ? "Deleting…"
                                            : "Delete account"}
                                    </Clickable.Button>
                                </AlertDialog.Footer>
                            </AlertDialog.Content>
                        </AlertDialog.Portal>
                    </AlertDialog.Root>
                </Card.Footer>
            </Card.Root>
        </SettingsSection>
    );
}
