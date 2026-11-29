"use client";

import { FileQuestionIcon } from "lucide-react";
import { FILES } from "#/blocks/builder-03/data";
import { Empty } from "#/ui/empty";

// What the active editor tab holds: the file's name, its path, its
// language and its size. It follows the tab in front of the active
// tabset, whichever way it got there (a click on a tab, the explorer, a
// close that brought another forward).
export function PropertiesPanel({
    fileId,
    openCount,
}: {
    fileId: string | undefined;
    openCount: number;
}) {
    const file = fileId ? FILES[fileId] : undefined;
    if (!file) {
        return (
            <Empty.Root>
                <Empty.Header>
                    <Empty.Icon>
                        <FileQuestionIcon aria-hidden="true" />
                    </Empty.Icon>
                    <Empty.Title as="h2">No file open</Empty.Title>
                    <Empty.Description>
                        Open a file from the explorer to see its properties.
                    </Empty.Description>
                </Empty.Header>
            </Empty.Root>
        );
    }
    const lines = file.source.split("\n").length;
    const rows: [string, string][] = [
        ["Path", file.path],
        ["Language", file.language],
        ["Lines", String(lines)],
        ["Size", `${new Blob([file.source]).size} bytes`],
        ["Open tabs", String(openCount)],
    ];
    return (
        <section
            aria-label="File properties"
            className="flex flex-col gap-3 p-3"
        >
            <h2 className="font-medium break-all">{file.name}</h2>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                {rows.map(([term, value]) => (
                    <div key={term} className="contents">
                        <dt className="text-palette-accent/85">{term}</dt>
                        <dd className="font-mono text-xs leading-5 break-all">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
