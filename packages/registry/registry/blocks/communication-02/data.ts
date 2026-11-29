// The block's fixtures: the conversations and their messages, and the
// stand-ins for the app's send and for the other person's answer. No
// network: the app replaces `sendMessage` and `awaitReply` with its own
// (a socket, a subscription).

/** The fixtures' today: a message of this day shows its time, not its day. */
export const TODAY = "2026-11-29";

export type Attachment = { id: string; name: string; size: number };

export type ChatMessage = {
    id: string;
    /** who wrote it; `null` is the reader */
    from: string | null;
    text: string;
    /** when it was sent, as an ISO date and time */
    sent: string;
    attachments: Attachment[];
};

export type Conversation = {
    id: string;
    /** the other person */
    name: string;
    online: boolean;
    unread: number;
    messages: ChatMessage[];
};

const message = (
    id: string,
    from: string | null,
    text: string,
    sent: string,
    attachments: Attachment[] = [],
): ChatMessage => ({ id, from, text, sent, attachments });

export const CONVERSATIONS: Conversation[] = [
    {
        id: "grace",
        name: "Grace Hopper",
        online: true,
        unread: 2,
        messages: [
            message(
                "g1",
                "Grace Hopper",
                "Morning! Did the nightly run pass?",
                "2026-11-29T09:02",
            ),
            message(
                "g2",
                null,
                "It did, all green. The slow test is down to four seconds.",
                "2026-11-29T09:05",
            ),
            message(
                "g3",
                "Grace Hopper",
                "Nice work. I wrote up the release notes, have a look when you can.",
                "2026-11-29T09:11",
                [{ id: "g3-a1", name: "Release notes.pdf", size: 184_000 }],
            ),
            message(
                "g4",
                "Grace Hopper",
                "And bring cookies to the review tomorrow?",
                "2026-11-29T09:12",
            ),
        ],
    },
    {
        id: "alan",
        name: "Alan Turing",
        online: false,
        unread: 0,
        messages: [
            message(
                "a1",
                null,
                "Is the puzzle ready for the newsletter?",
                "2026-11-28T16:40",
            ),
            message(
                "a2",
                "Alan Turing",
                "Almost. I am checking that nobody can solve it.",
                "2026-11-28T16:52",
            ),
        ],
    },
    {
        id: "barbara",
        name: "Barbara Liskov",
        online: true,
        unread: 0,
        messages: [
            message(
                "b1",
                "Barbara Liskov",
                "The storage interfaces are merged.",
                "2026-11-27T11:20",
            ),
            message(
                "b2",
                null,
                "Great, I will move the importer over this week.",
                "2026-11-27T11:31",
            ),
        ],
    },
    {
        id: "edsger",
        name: "Edsger Dijkstra",
        online: false,
        unread: 0,
        messages: [
            message(
                "e1",
                "Edsger Dijkstra",
                "The route to the offsite avoids the bridge. See you there.",
                "2026-11-25T08:15",
            ),
        ],
    },
];

/** What each person answers, in turn. */
const ANSWERS = [
    "Sounds good to me.",
    "Thanks, I will take a look.",
    "Agreed. Let us talk tomorrow.",
];

/** Stands in for the app's request that sends a message. */
export function sendMessage(
    _conversationId: string,
    _text: string,
    _attachments: readonly Attachment[],
): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 200));
}

/**
 * Stands in for the other person: they start typing after a moment
 * (`onTyping`), then answer. Returns a cancel for an unmounted block.
 */
export function awaitReply(
    conversation: Conversation,
    onTyping: () => void,
    onReply: (text: string) => void,
): () => void {
    const typing = setTimeout(onTyping, 600);
    const answer = setTimeout(
        () =>
            onReply(
                ANSWERS[conversation.messages.length % ANSWERS.length] ?? "",
            ),
        2200,
    );
    return () => {
        clearTimeout(typing);
        clearTimeout(answer);
    };
}
