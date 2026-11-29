"use client";

import { MailOpenIcon } from "lucide-react";
import { type ReactNode, type RefObject, useId } from "react";
import { Text } from "#/atoms/text";
import { formatWhen } from "#/blocks/communication-01/components/message-list";
import { ReplyComposer } from "#/blocks/communication-01/components/reply-composer";
import type { Message, Person } from "#/blocks/communication-01/data";
import { Avatar } from "#/ui/avatar";
import { Empty } from "#/ui/empty";
import { Separator } from "#/ui/separator";

const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

function Sender({ from, sent }: { from: Person; sent: string }) {
    return (
        <div className="flex items-center gap-3">
            <Avatar.Root aria-hidden="true">
                <Avatar.Fallback>{initials(from.name)}</Avatar.Fallback>
            </Avatar.Root>
            <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium">{from.name}</span>
                <span className="break-all text-xs text-palette-accent/85">
                    {from.email}
                </span>
            </div>
            <span className="shrink-0 text-xs text-palette-accent/85">
                {formatWhen(sent)}
            </span>
        </div>
    );
}

// The open message: its subject (the heading, focusable so a narrow view
// can move the keyboard to it), its sender and text, the replies so far,
// and the reply composer. Nothing open, it says how to open one.
export function MessageReader({
    message,
    heading,
    back,
    onReply,
}: {
    message: Message | null;
    heading: RefObject<HTMLHeadingElement | null>;
    back?: ReactNode;
    onReply: (message: Message, body: string) => Promise<void>;
}) {
    const subjectId = useId();
    if (!message) {
        return (
            <Empty.Root className="h-full">
                <Empty.Header>
                    <Empty.Icon>
                        <MailOpenIcon />
                    </Empty.Icon>
                    <Empty.Title>No message open</Empty.Title>
                    <Empty.Description>
                        Choose a message to read it here.
                    </Empty.Description>
                </Empty.Header>
            </Empty.Root>
        );
    }
    return (
        <article aria-labelledby={subjectId} className="flex flex-col gap-4">
            {back}
            <Text.Heading
                as="h2"
                id={subjectId}
                ref={heading}
                tabIndex={-1}
                className="text-lg outline-none"
            >
                {message.subject}
            </Text.Heading>
            <Sender from={message.from} sent={message.sent} />
            <div className="flex flex-col gap-3 text-sm">
                {message.body.map((paragraph, index) => (
                    // the paragraphs never move: their place keys them
                    // biome-ignore lint/suspicious/noArrayIndexKey: see above
                    <p key={index}>{paragraph}</p>
                ))}
            </div>
            {message.replies.length > 0 && (
                <ol aria-label="Replies" className="flex flex-col gap-4">
                    {message.replies.map((reply) => (
                        <li key={reply.id} className="flex flex-col gap-3">
                            <Separator />
                            <Sender from={reply.from} sent={reply.sent} />
                            <p className="whitespace-pre-line text-sm">
                                {reply.body}
                            </p>
                        </li>
                    ))}
                </ol>
            )}
            <Separator />
            <ReplyComposer
                key={message.id}
                to={message.from.name}
                onSend={(body) => onReply(message, body)}
            />
        </article>
    );
}
