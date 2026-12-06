"use client";

import { ArrowLeftIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { Composer } from "#/blocks/communication-02/components/composer";
import {
    ConversationList,
    initials,
} from "#/blocks/communication-02/components/conversation-list";
import { MessageThread } from "#/blocks/communication-02/components/message-thread";
import { useNarrow } from "#/blocks/communication-02/components/use-narrow";
import {
    type Attachment,
    awaitReply,
    CONVERSATIONS,
    type Conversation,
    sendMessage,
} from "#/blocks/communication-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";
import { Tooltip } from "#/ui/tooltip";

// Communication 02 — a chat: the conversations beside the open one's
// thread and composer. Enter sends, Shift+Enter starts a new line, the
// paperclip attaches files as chips; after a message the other person
// types (the indicator) and answers. Opening a conversation reads it.
// Narrower than 720px the list and the thread are one view at a time, with
// a way back. Everything runs on the fixtures in `data.ts`.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Communication02({ className }: { className?: string }) {
    const [root, narrow] = useNarrow<HTMLDivElement>(720);
    const listTitle = useId();
    const threadTitle = useId();
    const [conversations, setConversations] = useState(CONVERSATIONS);
    const [openId, setOpenId] = useState<string>(CONVERSATIONS[0]?.id ?? "");
    const [typing, setTyping] = useState<string | null>(null);
    // Narrow, whether the thread is shown instead of the list; the view's
    // heading takes the focus when it changes.
    const [reading, setReading] = useState(false);
    const listHeading = useRef<HTMLHeadingElement>(null);
    const threadHeading = useRef<HTMLHeadingElement>(null);
    const moved = useRef(false);
    useEffect(() => {
        if (!moved.current) return;
        moved.current = false;
        (reading ? threadHeading : listHeading).current?.focus();
    }, [reading]);
    // The other people's pending answers, cancelled if the block goes away.
    const pending = useRef<(() => void)[]>([]);
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            for (const cancel of pending.current) cancel();
        };
    }, []);

    const open = conversations.find((one) => one.id === openId);
    const unread = conversations.reduce((sum, one) => sum + one.unread, 0);

    const update = (id: string, change: (one: Conversation) => Conversation) =>
        setConversations((all) =>
            all.map((one) => (one.id === id ? change(one) : one)),
        );

    const openConversation = (conversation: Conversation) => {
        setOpenId(conversation.id);
        update(conversation.id, (one) => ({ ...one, unread: 0 }));
        moved.current = narrow;
        setReading(true);
    };

    // The first conversation is open from the start: it is read.
    // biome-ignore lint/correctness/useExhaustiveDependencies: once, at mount
    useEffect(() => {
        if (openId) update(openId, (one) => ({ ...one, unread: 0 }));
    }, []);

    // The open conversation when an answer lands (it may have changed).
    // Whether it is on screen then (narrow, the list may be shown instead).
    const openIdRef = useRef(openId);
    openIdRef.current = openId;
    const showingRef = useRef(true);
    showingRef.current = !narrow || reading;

    async function send(text: string, attachments: Attachment[]) {
        if (!open) return;
        const id = open.id;
        const now = () => new Date().toISOString().slice(0, 16);
        update(id, (one) => ({
            ...one,
            messages: [
                ...one.messages,
                {
                    id: `${id}-${one.messages.length + 1}`,
                    from: null,
                    text,
                    sent: now(),
                    attachments,
                },
            ],
        }));
        await sendMessage(id, text, attachments);
        if (!mounted.current) return;
        pending.current.push(
            awaitReply(
                open,
                () => setTyping(id),
                (answer) => {
                    setTyping((current) => (current === id ? null : current));
                    update(id, (one) => ({
                        ...one,
                        unread:
                            id === openIdRef.current && showingRef.current
                                ? 0
                                : one.unread + 1,
                        messages: [
                            ...one.messages,
                            {
                                id: `${id}-${one.messages.length + 1}`,
                                from: one.name,
                                text: answer,
                                sent: now(),
                                attachments: [],
                            },
                        ],
                    }));
                },
            ),
        );
    }

    const list = (
        <nav aria-labelledby={listTitle} className="flex flex-col gap-3">
            <Text.Heading
                as="h2"
                id={listTitle}
                ref={listHeading}
                tabIndex={-1}
                className="px-2 text-base outline-none"
            >
                Conversations
            </Text.Heading>
            <ConversationList
                conversations={conversations}
                open={narrow ? null : openId}
                onOpen={openConversation}
            />
        </nav>
    );

    const thread = open && (
        <section
            aria-labelledby={threadTitle}
            className="flex h-full min-h-0 flex-col"
        >
            <header className="flex items-center gap-3 border-b border-palette-line p-3">
                {narrow && (
                    <Tooltip.Root>
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    variant="ghost"
                                    shape="square"
                                    size="sm"
                                    aria-label="Back to conversations"
                                    onClick={() => {
                                        moved.current = true;
                                        setReading(false);
                                    }}
                                />
                            }
                        >
                            <ArrowLeftIcon className="rtl:-scale-x-100" />
                        </Tooltip.Trigger>
                        <Tooltip.Content>Back to conversations</Tooltip.Content>
                    </Tooltip.Root>
                )}
                <Avatar.Root aria-hidden="true">
                    <Avatar.Fallback>{initials(open.name)}</Avatar.Fallback>
                </Avatar.Root>
                <div className="flex flex-col">
                    <Text.Heading
                        as="h2"
                        id={threadTitle}
                        ref={threadHeading}
                        tabIndex={-1}
                        className="text-base outline-none"
                    >
                        {open.name}
                    </Text.Heading>
                    <span className="text-xs text-palette-accent/85">
                        {open.online ? "Online" : "Offline"}
                    </span>
                </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
                <MessageThread
                    conversation={open}
                    typing={typing === open.id}
                />
            </div>
            <div className="border-t border-palette-line p-3">
                <Composer key={open.id} to={open.name} onSend={send} />
            </div>
        </section>
    );

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
                className,
            )}
        >
            <header className="flex flex-col gap-1">
                <Text.Heading>Chat</Text.Heading>
                <p className="text-sm text-palette-accent/85">
                    {unread === 0
                        ? "You are all caught up."
                        : `${unread} unread ${unread === 1 ? "message" : "messages"}.`}
                </p>
            </header>
            <div
                className={foundation.panel({
                    class: "flex min-h-0 flex-1 overflow-hidden",
                })}
            >
                {narrow ? (
                    reading && thread ? (
                        <div className="min-w-0 flex-1">{thread}</div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-2">{list}</div>
                    )
                ) : (
                    <>
                        <div className="w-72 shrink-0 overflow-y-auto border-e border-palette-line p-2">
                            {list}
                        </div>
                        <div className="min-w-0 flex-1">{thread}</div>
                    </>
                )}
            </div>
        </div>
    );
}
