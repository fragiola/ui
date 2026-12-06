"use client";

import { BracesIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { type FormField, schemaOf } from "#/blocks/builder-02/data";
import { foundation } from "#/families/foundation";
import { Dialog } from "#/ui/dialog";

// The form as JSON, what the app stores and renders from: a dialog with
// the schema, read only, selectable to copy. It follows every change.
export function SchemaDialog({ fields }: { fields: FormField[] }) {
    const json = JSON.stringify(schemaOf(fields), null, 2);
    return (
        <Dialog.Root>
            <Dialog.Trigger
                render={<Clickable.Button variant="outline" size="sm" />}
            >
                <BracesIcon aria-hidden="true" />
                View JSON
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Content>
                    <Dialog.Header>
                        <Dialog.Title>Form schema</Dialog.Title>
                        <Dialog.Description>
                            The fields as your app stores them, in order.
                        </Dialog.Description>
                    </Dialog.Header>
                    <Dialog.Body>
                        {/* The browser makes the scrolling region a tab stop. */}
                        <pre
                            className={foundation.panel({
                                class: [
                                    foundation.focusInset(),
                                    "max-h-80 overflow-auto p-3 font-mono text-xs",
                                ],
                            })}
                        >
                            {json}
                        </pre>
                    </Dialog.Body>
                    <Dialog.Footer>
                        <Dialog.Close
                            render={<Clickable.Button variant="outline" />}
                        >
                            Close
                        </Dialog.Close>
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
