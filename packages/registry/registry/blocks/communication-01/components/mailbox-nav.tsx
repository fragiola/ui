"use client";

import {
    ArchiveIcon,
    InboxIcon,
    type LucideIcon,
    SendIcon,
    StarIcon,
} from "lucide-react";
import {
    inMailbox,
    MAILBOXES,
    type MailboxId,
    type Message,
} from "#/blocks/communication-01/data";
import { menu } from "#/families/menu";

const ICONS: Record<MailboxId, LucideIcon> = {
    inbox: InboxIcon,
    starred: StarIcon,
    sent: SendIcon,
    archive: ArchiveIcon,
};

// The mailboxes, each with its unread count; the open one is the set's
// current item.
export function MailboxNav({
    messages,
    mailbox,
    onMailboxChange,
}: {
    messages: readonly Message[];
    mailbox: MailboxId;
    onMailboxChange: (mailbox: MailboxId) => void;
}) {
    return (
        <ul className="flex flex-col gap-0.5">
            {MAILBOXES.map(({ id, label }) => {
                const Icon = ICONS[id];
                const unread = inMailbox(messages, id).filter(
                    (message) => message.unread,
                ).length;
                return (
                    <li key={id}>
                        <button
                            type="button"
                            aria-current={id === mailbox || undefined}
                            className={menu.navItem()}
                            onClick={() => onMailboxChange(id)}
                        >
                            <Icon aria-hidden="true" />
                            <span className="flex-1">{label}</span>
                            {unread > 0 && (
                                <span className="text-xs tabular-nums text-palette-accent/85">
                                    {unread}
                                    <span className="sr-only"> unread</span>
                                </span>
                            )}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
