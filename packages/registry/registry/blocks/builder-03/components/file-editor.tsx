"use client";

import { FILES } from "#/blocks/builder-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// An editor tab's content: the file's source, read only, with its line
// numbers. The browser makes the scrolling region a tab stop, so the
// keyboard can scroll it; the ring is the inset one.
export function FileEditor({ fileId }: { fileId: string }) {
    const file = FILES[fileId];
    if (!file) return null;
    const lines = file.source.split("\n");
    return (
        <pre
            className={cn(
                foundation.focusInset(),
                "h-full overflow-auto p-4 font-mono text-xs leading-relaxed",
            )}
        >
            {lines.map((line, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a line is its number
                <span key={index} className="block">
                    <span
                        aria-hidden="true"
                        className="inline-block w-8 pe-3 text-end text-palette-accent/85 select-none"
                    >
                        {index + 1}
                    </span>
                    {line}
                </span>
            ))}
        </pre>
    );
}
