"use client";

import { PaperclipIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { Badge } from "#/atoms/badge";
import { formatTime } from "#/blocks/communication-02/components/conversation-list";
import type { Conversation } from "#/blocks/communication-02/data";
import { cn } from "#/lib/cn";

const kilobytes = new Intl.NumberFormat("en", {
    notation: "compact",
    style: "unit",
    unit: "byte",
    unitDisplay: "narrow",
});

// The conversation's messages, oldest first: the reader's at the inline
// end on the neutral fill, the other person's at the start on `soft`, each
// with its attachments and time. While the other person types, a line says
// so (a polite live region, so a screen reader hears it too). The thread
// keeps its newest message in view.
export function MessageThread({
    conversation,
    typing,
}: {
    conversation: Conversation;
    typing: boolean;
}) {
    const end = useRef<HTMLDivElement>(null);
    const count = conversation.messages.length;
    // biome-ignore lint/correctness/useExhaustiveDependencies: a new message or the typing line scrolls
    useEffect(() => {
        end.current?.scrollIntoView({ block: "nearest" });
    }, [count, typing]);
    return (
        <div className="flex flex-col gap-3">
            <ol aria-label="Messages" className="flex flex-col gap-3">
                {conversation.messages.map((message) => {
                    const mine = message.from === null;
                    return (
                        <li
                            key={message.id}
                            className={cn(
                                "flex max-w-[85%] flex-col gap-1",
                                mine ? "items-end self-end" : "items-start",
                            )}
                        >
                            <span className="sr-only">
                                {mine ? "You" : message.from}:
                            </span>
                            {message.text && (
                                <p
                                    className={cn(
                                        "whitespace-pre-line break-words rounded-lg px-3 py-2 text-sm",
                                        mine
                                            ? "palette-neutral bg-palette-base text-palette-contrast"
                                            : "bg-palette-soft",
                                    )}
                                >
                                    {message.text}
                                </p>
                            )}
                            {message.attachments.length > 0 && (
                                <ul
                                    aria-label="Attachments"
                                    className="flex flex-wrap gap-1"
                                >
                                    {message.attachments.map((file) => (
                                        <li key={file.id} className="flex">
                                            <Badge
                                                variant="outline"
                                                className="gap-1.5"
                                            >
                                                <PaperclipIcon aria-hidden="true" />
                                                <span className="break-all">
                                                    {file.name}
                                                </span>
                                                <span className="font-normal text-palette-accent/85">
                                                    {kilobytes.format(
                                                        file.size,
                                                    )}
                                                </span>
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <span className="text-xs text-palette-accent/85">
                                {formatTime(message.sent)}
                            </span>
                        </li>
                    );
                })}
            </ol>
            <div aria-live="polite" className="min-h-5 text-xs">
                {typing && (
                    <span className="flex items-center gap-2 text-palette-accent/85">
                        <span aria-hidden="true" className="flex gap-0.5">
                            <span className="size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85" />
                            <span className="size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85" />
                            <span className="size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85" />
                        </span>
                        {conversation.name} is typing…
                    </span>
                )}
            </div>
            <div ref={end} />
        </div>
    );
}
