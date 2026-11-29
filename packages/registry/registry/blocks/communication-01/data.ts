// The block's fixtures: the mailboxes, the messages in them with their
// replies, who is reading, and the stand-in for the app's send. No
// network: the app replaces `sendReply` with its own.

export type MailboxId = "inbox" | "starred" | "sent" | "archive";

export const MAILBOXES: { id: MailboxId; label: string }[] = [
    { id: "inbox", label: "Inbox" },
    { id: "starred", label: "Starred" },
    { id: "sent", label: "Sent" },
    { id: "archive", label: "Archive" },
];

export type Person = { name: string; email: string };

export type Reply = { id: string; from: Person; body: string; sent: string };

export type Message = {
    id: string;
    /** where it is filed; "starred" is a flag, not a place */
    mailbox: Exclude<MailboxId, "starred">;
    from: Person;
    subject: string;
    /** its paragraphs */
    body: string[];
    /** when it arrived, as an ISO date and time */
    sent: string;
    unread: boolean;
    starred: boolean;
    replies: Reply[];
};

/** The fixtures' today: a message of this day shows its time. */
export const TODAY = "2026-11-29";

export const ME: Person = { name: "Ada Lovelace", email: "ada@example.com" };

const person = (name: string) => ({
    name,
    email: `${name.split(" ")[0]?.toLowerCase()}@example.com`,
});

export const MESSAGES: Message[] = [
    {
        id: "m1",
        mailbox: "inbox",
        from: person("Grace Hopper"),
        subject: "Compiler review on Thursday",
        body: [
            "Hi Ada,",
            "Could we move the compiler review to Thursday afternoon? The test suite needs one more day, and I would rather show you numbers than promises.",
            "I will send the agenda tomorrow morning.",
        ],
        sent: "2026-11-29T09:42",
        unread: true,
        starred: true,
        replies: [],
    },
    {
        id: "m2",
        mailbox: "inbox",
        from: person("Alan Turing"),
        subject: "Re: Puzzle for the newsletter",
        body: [
            "I have a puzzle that should keep the team busy over lunch: a machine that decides whether another machine stops.",
            "Spoiler: it cannot. Shall I write it up for Friday's issue?",
        ],
        sent: "2026-11-29T08:15",
        unread: true,
        starred: false,
        replies: [
            {
                id: "m2-r1",
                from: ME,
                body: "Yes please! Keep it under five hundred words.",
                sent: "2026-11-28T17:02",
            },
        ],
    },
    {
        id: "m3",
        mailbox: "inbox",
        from: person("Barbara Liskov"),
        subject: "Interfaces for the storage layer",
        body: [
            "I sketched the interfaces for the storage layer. Every implementation can stand in for another, so the tests run against the in-memory one.",
            "Comments welcome before Monday.",
        ],
        sent: "2026-11-28T16:30",
        unread: false,
        starred: false,
        replies: [],
    },
    {
        id: "m4",
        mailbox: "inbox",
        from: person("Edsger Dijkstra"),
        subject: "Shortest route to the offsite",
        body: [
            "I computed the shortest route from the office to the offsite venue. It avoids the bridge, which is closed on Saturdays.",
            "The map is attached to the calendar invitation.",
        ],
        sent: "2026-11-27T11:05",
        unread: true,
        starred: false,
        replies: [],
    },
    {
        id: "m5",
        mailbox: "inbox",
        from: person("Margaret Hamilton"),
        subject: "Launch checklist, final version",
        body: [
            "Here is the final launch checklist. Every alarm has an owner and a way to recover from it.",
            "Please sign it off by Wednesday.",
        ],
        sent: "2026-11-26T14:48",
        unread: false,
        starred: true,
        replies: [],
    },
    {
        id: "m6",
        mailbox: "inbox",
        from: person("Donald Knuth"),
        subject: "A cheque for a typo",
        body: [
            "You found a typo on page 214. A cheque for $2.56 is in the post.",
            "Thank you for reading so carefully.",
        ],
        sent: "2026-11-24T10:20",
        unread: false,
        starred: false,
        replies: [],
    },
    {
        id: "m7",
        mailbox: "sent",
        from: ME,
        subject: "Notes on the analytical engine",
        body: [
            "Attached are my notes on the engine, with the program that computes the Bernoulli numbers.",
        ],
        sent: "2026-11-25T19:00",
        unread: false,
        starred: false,
        replies: [],
    },
    {
        id: "m8",
        mailbox: "archive",
        from: person("Charles Babbage"),
        subject: "Funding for the difference engine",
        body: [
            "The committee has asked for another report before it releases the funds.",
        ],
        sent: "2026-10-30T09:00",
        unread: false,
        starred: false,
        replies: [],
    },
];

/** The messages a mailbox shows: its own, or every starred one. */
export function inMailbox(
    messages: readonly Message[],
    mailbox: MailboxId,
): Message[] {
    return messages.filter((message) =>
        mailbox === "starred" ? message.starred : message.mailbox === mailbox,
    );
}

/** Stands in for the app's request that sends a reply. */
export function sendReply(_messageId: string, _body: string): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 400));
}
