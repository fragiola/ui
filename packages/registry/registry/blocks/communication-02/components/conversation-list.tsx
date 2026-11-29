"use client";

import { Badge } from "#/atoms/badge";
import { type Conversation, TODAY } from "#/blocks/communication-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";

export const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
});

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** When a message was sent: "9:12 AM" today, else "Nov 27". */
export const formatTime = (iso: string) =>
    iso.startsWith(TODAY)
        ? time.format(new Date(iso))
        : day.format(new Date(iso));

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full items-center gap-3 rounded-md px-2 py-2 text-start text-sm transition-colors duration-150",
);

// The conversations: the person (a dot while they are online), the last
// message and its time, and how many are unread. The open one is the set's
// current item.
export function ConversationList({
    conversations,
    open,
    onOpen,
}: {
    conversations: readonly Conversation[];
    open: string | null;
    onOpen: (conversation: Conversation) => void;
}) {
    return (
        <ul className="flex flex-col gap-0.5">
            {conversations.map((conversation) => {
                const last = conversation.messages.at(-1);
                return (
                    <li key={conversation.id}>
                        <button
                            type="button"
                            aria-current={conversation.id === open || undefined}
                            className={item}
                            onClick={() => onOpen(conversation)}
                        >
                            <span
                                aria-hidden="true"
                                className="relative shrink-0"
                            >
                                <Avatar.Root>
                                    <Avatar.Fallback>
                                        {initials(conversation.name)}
                                    </Avatar.Fallback>
                                </Avatar.Root>
                                {conversation.online && (
                                    <span
                                        aria-hidden="true"
                                        className="palette-green absolute end-0 bottom-0 size-2.5 rounded-full bg-palette-base"
                                    />
                                )}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="flex items-center gap-2">
                                    <span className="flex-1 font-medium">
                                        {conversation.name}
                                        {conversation.online && (
                                            <span className="sr-only">
                                                , online
                                            </span>
                                        )}
                                    </span>
                                    {last && (
                                        <span className="shrink-0 text-xs text-palette-accent/85">
                                            {formatTime(last.sent)}
                                        </span>
                                    )}
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="min-w-0 flex-1 break-words text-palette-accent/85">
                                        {last
                                            ? `${last.from ? "" : "You: "}${last.text || "Sent an attachment"}`
                                            : "No messages yet"}
                                    </span>
                                    {conversation.unread > 0 && (
                                        <Badge
                                            variant="solid"
                                            className="palette-blue shrink-0 tabular-nums"
                                        >
                                            {conversation.unread}
                                            <span className="sr-only">
                                                {" "}
                                                unread
                                            </span>
                                        </Badge>
                                    )}
                                </span>
                            </span>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
