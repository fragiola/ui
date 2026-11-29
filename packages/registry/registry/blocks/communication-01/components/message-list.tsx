"use client";

import { MailIcon } from "lucide-react";
import { type Message, TODAY } from "#/blocks/communication-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { SearchField } from "#/ui/search-field";
import { Tabs } from "#/ui/tabs";

export type Show = "all" | "unread";

const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
});
const date = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** When a message came: the time today, else the day. */
export function formatWhen(iso: string): string {
    const when = new Date(iso);
    return iso.startsWith(TODAY) ? time.format(when) : date.format(when);
}

/** A message's first line, cut at a word to about 80 characters. */
function preview(message: Message): string {
    const line = message.body.find((one) => one.length > 20) ?? "";
    if (line.length <= 80) return line;
    return `${line.slice(0, line.lastIndexOf(" ", 80))}…`;
}

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-start text-sm transition-colors duration-150",
);

// A mailbox's messages: the search (sender, subject or text), the All and
// Unread tabs, then one button per message, its sender, time, subject and
// first line; an unread one is marked (a dot, and "unread" for a screen
// reader). The open message is the set's current item.
export function MessageList({
    messages,
    open,
    query,
    show,
    onQueryChange,
    onShowChange,
    onOpen,
}: {
    messages: readonly Message[];
    open: string | null;
    query: string;
    show: Show;
    onQueryChange: (query: string) => void;
    onShowChange: (show: Show) => void;
    onOpen: (message: Message) => void;
}) {
    const text = query.trim().toLowerCase();
    const found = messages.filter(
        (message) =>
            !text ||
            message.from.name.toLowerCase().includes(text) ||
            message.subject.toLowerCase().includes(text) ||
            message.body.some((line) => line.toLowerCase().includes(text)),
    );
    const list = (shown: readonly Message[]) =>
        shown.length === 0 ? (
            <Empty.Root>
                <Empty.Header>
                    <Empty.Icon>
                        <MailIcon />
                    </Empty.Icon>
                    <Empty.Title>No messages</Empty.Title>
                    <Empty.Description>
                        {text
                            ? "Nothing matches this search."
                            : "You are all caught up."}
                    </Empty.Description>
                </Empty.Header>
            </Empty.Root>
        ) : (
            <ul className="flex flex-col gap-0.5">
                {shown.map((message) => (
                    <li key={message.id}>
                        <button
                            type="button"
                            aria-current={message.id === open || undefined}
                            className={item}
                            onClick={() => onOpen(message)}
                        >
                            <span className="flex items-center gap-2">
                                {message.unread && (
                                    <span
                                        aria-hidden="true"
                                        className="palette-blue size-2 shrink-0 rounded-full bg-palette-base"
                                    />
                                )}
                                <span
                                    className={cn(
                                        "flex-1",
                                        message.unread && "font-semibold",
                                    )}
                                >
                                    {message.from.name}
                                    {message.unread && (
                                        <span className="sr-only">
                                            , unread
                                        </span>
                                    )}
                                </span>
                                <span className="shrink-0 text-xs text-palette-accent/85">
                                    {formatWhen(message.sent)}
                                </span>
                            </span>
                            <span className="font-medium">
                                {message.subject}
                            </span>
                            <span className="text-palette-accent/85">
                                {preview(message)}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        );
    return (
        <div className="flex flex-col gap-3">
            <Field.Row>
                <SearchField.Root value={query} onValueChange={onQueryChange}>
                    <SearchField.Icon />
                    <SearchField.Input
                        aria-label="Search mail"
                        placeholder="Search mail…"
                    />
                    <SearchField.ClearButton aria-label="Clear search" />
                </SearchField.Root>
            </Field.Row>
            <Tabs.Root
                value={show}
                onValueChange={(value) => onShowChange(value as Show)}
            >
                <Tabs.List>
                    <Tabs.Tab value="all">All</Tabs.Tab>
                    <Tabs.Tab value="unread">Unread</Tabs.Tab>
                    <Tabs.Indicator />
                </Tabs.List>
                <Tabs.Panel value="all">{list(found)}</Tabs.Panel>
                <Tabs.Panel value="unread">
                    {list(
                        // the open message stays while it is read
                        found.filter(
                            (message) => message.unread || message.id === open,
                        ),
                    )}
                </Tabs.Panel>
            </Tabs.Root>
        </div>
    );
}
