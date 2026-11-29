"use client";

import { ArrowLeftIcon, CircleCheckIcon, InboxIcon } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { MailboxNav } from "#/blocks/communication-01/components/mailbox-nav";
import {
    MessageList,
    type Show,
} from "#/blocks/communication-01/components/message-list";
import { MessageReader } from "#/blocks/communication-01/components/message-reader";
import { useNarrow } from "#/blocks/communication-01/components/use-narrow";
import {
    inMailbox,
    MAILBOXES,
    type MailboxId,
    ME,
    MESSAGES,
    type Message,
    sendReply,
} from "#/blocks/communication-01/data";
import { cn } from "#/lib/cn";
import { Splitter } from "#/ui/splitter";
import { Toast, type ToastData } from "#/ui/toast";

// Communication 01 — an inbox in three Splitter panes: the mailboxes, the
// mailbox's messages (a search and the All and Unread tabs), and the open
// message with its replies and a reply composer. Drag a rule, or Tab onto
// it and use the arrows; the mailboxes collapse. Opening a message marks
// it read; a reply lands in the thread and ends in a toast. Narrower than
// 860px the panes become one view at a time, with a way back.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Communication01({ className }: { className?: string }) {
    return (
        <Toast.Provider>
            <Inbox className={className} />
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}

type Pane = "mailboxes" | "messages" | "message";

function Inbox({ className }: { className?: string }) {
    const toasts = Toast.useToastManager<ToastData>();
    const [root, narrow] = useNarrow<HTMLDivElement>(860);
    const listTitle = useId();
    const [messages, setMessages] = useState(MESSAGES);
    const [mailbox, setMailbox] = useState<MailboxId>("inbox");
    const [query, setQuery] = useState("");
    const [show, setShow] = useState<Show>("all");
    const [openId, setOpenId] = useState<string | null>(null);
    // Narrow, the one pane shown; its heading takes the focus when it
    // changes, so the keyboard lands on the new view.
    const [pane, setPane] = useState<Pane>("messages");
    const headings = {
        mailboxes: useRef<HTMLHeadingElement>(null),
        messages: useRef<HTMLHeadingElement>(null),
        message: useRef<HTMLHeadingElement>(null),
    };
    const moved = useRef(false);
    const go = (next: Pane) => {
        moved.current = narrow;
        setPane(next);
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: the headings are refs
    useEffect(() => {
        if (!moved.current) return;
        moved.current = false;
        headings[pane].current?.focus();
    }, [pane]);

    const label =
        MAILBOXES.find((box) => box.id === mailbox)?.label ?? "Mailbox";
    const shown = inMailbox(messages, mailbox);
    const open = messages.find((message) => message.id === openId) ?? null;
    const unread = messages.filter(
        (message) => message.mailbox === "inbox" && message.unread,
    ).length;

    const openMessage = (message: Message) => {
        setOpenId(message.id);
        setMessages((all) =>
            all.map((one) =>
                one.id === message.id ? { ...one, unread: false } : one,
            ),
        );
        go("message");
    };

    async function reply(message: Message, body: string) {
        await sendReply(message.id, body);
        setMessages((all) =>
            all.map((one) =>
                one.id === message.id
                    ? {
                          ...one,
                          replies: [
                              ...one.replies,
                              {
                                  id: `${one.id}-r${one.replies.length + 1}`,
                                  from: ME,
                                  body,
                                  sent: new Date().toISOString().slice(0, 16),
                              },
                          ],
                      }
                    : one,
            ),
        );
        toasts.add({
            title: "Reply sent",
            description: `Your reply to ${message.from.name} is on its way.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    const back = (to: Pane, text: string) =>
        narrow ? <BackButton onClick={() => go(to)}>{text}</BackButton> : null;

    const mailboxes = (
        <nav
            aria-labelledby={`${listTitle}-boxes`}
            className="flex flex-col gap-3"
        >
            {back("messages", label)}
            <Text.Heading
                as="h2"
                id={`${listTitle}-boxes`}
                ref={headings.mailboxes}
                tabIndex={-1}
                className="px-2 text-base outline-none"
            >
                Mailboxes
            </Text.Heading>
            <MailboxNav
                messages={messages}
                mailbox={mailbox}
                onMailboxChange={(next) => {
                    setMailbox(next);
                    setOpenId(null);
                    go("messages");
                }}
            />
        </nav>
    );

    const list = (
        <section aria-labelledby={listTitle} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                {narrow && (
                    <Clickable.Button
                        variant="outline"
                        size="sm"
                        onClick={() => go("mailboxes")}
                    >
                        <InboxIcon />
                        Mailboxes
                    </Clickable.Button>
                )}
                <Text.Heading
                    as="h2"
                    id={listTitle}
                    ref={headings.messages}
                    tabIndex={-1}
                    className="text-base outline-none"
                >
                    {label}
                </Text.Heading>
            </div>
            <MessageList
                messages={shown}
                open={openId}
                query={query}
                show={show}
                onQueryChange={setQuery}
                onShowChange={setShow}
                onOpen={openMessage}
            />
        </section>
    );

    const reader = (
        <MessageReader
            message={open}
            heading={headings.message}
            back={back("messages", label)}
            onReply={reply}
        />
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
                <Text.Heading>Mail</Text.Heading>
                <p className="text-sm text-palette-accent/85">
                    {unread === 0
                        ? "No unread messages."
                        : `${unread} unread in your inbox.`}
                </p>
            </header>
            {narrow ? (
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {pane === "mailboxes"
                        ? mailboxes
                        : pane === "message" && open
                          ? reader
                          : list}
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 overflow-hidden rounded-lg border border-palette-line">
                    <Splitter.Group className="h-full w-full">
                        <Splitter.Panel
                            id="mailboxes"
                            defaultSize="12rem"
                            minSize="9rem"
                            collapsible
                        >
                            <div className="h-full overflow-y-auto p-2">
                                {mailboxes}
                            </div>
                        </Splitter.Panel>
                        <Splitter.Separator aria-label="Resize the mailboxes">
                            <Splitter.Grip />
                        </Splitter.Separator>
                        <Splitter.Panel
                            id="messages"
                            defaultSize="21rem"
                            minSize="15rem"
                        >
                            <div className="h-full overflow-y-auto p-3">
                                {list}
                            </div>
                        </Splitter.Panel>
                        <Splitter.Separator aria-label="Resize the message list">
                            <Splitter.Grip />
                        </Splitter.Separator>
                        <Splitter.Panel id="message" minSize="16rem">
                            <div className="h-full overflow-y-auto p-4">
                                {reader}
                            </div>
                        </Splitter.Panel>
                    </Splitter.Group>
                </div>
            )}
        </div>
    );
}

function BackButton({
    onClick,
    children,
}: {
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Clickable.Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={onClick}
        >
            <ArrowLeftIcon className="rtl:-scale-x-100" />
            {children}
        </Clickable.Button>
    );
}
