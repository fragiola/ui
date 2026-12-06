"use client";

import { XIcon } from "lucide-react";
import { type Ref, useId } from "react";
import { Clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { Card } from "#/ui/card";
import { Clipboard } from "#/ui/clipboard";

// The report as CSV, written by the package's export from the table as it
// shows it: the text, and a button that copies it, ready to paste into a
// spreadsheet. No download: the block has no file system. Dismiss hands
// the focus back to the button that exported it (`onDismiss`).
export function CsvExport({
    csv,
    lines,
    headingRef,
    onDismiss,
}: {
    csv: string;
    lines: number;
    headingRef: Ref<HTMLHeadingElement>;
    onDismiss: () => void;
}) {
    const titleId = useId();
    return (
        <Card.Root role="region" aria-labelledby={titleId} className="min-w-0">
            <Card.Header>
                <Card.Title
                    id={titleId}
                    ref={headingRef}
                    tabIndex={-1}
                    as="h2"
                    className="outline-none"
                >
                    CSV export
                </Card.Title>
                <Card.Description>
                    {lines} lines, as the table shows them.
                </Card.Description>
                <Card.Action className="flex items-center gap-1">
                    <Clipboard.Root value={csv} announcement="CSV copied">
                        <Clipboard.Trigger className="aspect-auto px-3">
                            {({ copied }) => (
                                <>
                                    <Clipboard.Indicator />
                                    {copied ? "Copied" : "Copy CSV"}
                                </>
                            )}
                        </Clipboard.Trigger>
                    </Clipboard.Root>
                    <Clickable.Button
                        variant="icon"
                        shape="square"
                        size="sm"
                        aria-label="Dismiss the export"
                        onClick={onDismiss}
                    >
                        <XIcon />
                    </Clickable.Button>
                </Card.Action>
            </Card.Header>
            <Card.Content>
                <pre
                    className={foundation.panel({
                        class: [
                            foundation.focusInset(),
                            "max-h-48 overflow-auto p-3 font-mono text-xs",
                        ],
                    })}
                >
                    {csv}
                </pre>
            </Card.Content>
        </Card.Root>
    );
}
