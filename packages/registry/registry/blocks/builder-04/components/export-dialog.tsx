"use client";

import { BracesIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { Clipboard } from "#/ui/clipboard";
import { Dialog } from "#/ui/dialog";
import { Toolbar } from "#/ui/toolbar";

// The workflow as JSON: the flow document, what `createFlowModel` loads
// back and the app stores. Read only and selectable, with a copy button
// that announces the copy. It follows every change.
export function ExportDialog({ json }: { json: string }) {
    return (
        <Dialog.Root>
            <Dialog.Trigger
                render={<Toolbar.Button aria-label="Export JSON" />}
            >
                <BracesIcon aria-hidden="true" />
                <span className="hidden @2xl:inline">Export JSON</span>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Content>
                    <Dialog.Header>
                        <Dialog.Title>Export workflow</Dialog.Title>
                        <Dialog.Description>
                            The steps and their connections as a flow document,
                            ready to store and load again.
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
                        <Clipboard.Root
                            value={json}
                            announcement="Workflow JSON copied"
                        >
                            <Clipboard.Trigger className="aspect-auto px-3">
                                {({ copied }) => (
                                    <>
                                        <Clipboard.Indicator />
                                        {copied ? "Copied" : "Copy JSON"}
                                    </>
                                )}
                            </Clipboard.Trigger>
                        </Clipboard.Root>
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
