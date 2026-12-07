import { NgTemplateOutlet } from "@angular/common";
import {
    afterNextRender,
    Component,
    computed,
    DestroyRef,
    type ElementRef,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { LucideArrowLeft } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { Composer } from "#/blocks/communication-02/components/composer";
import {
    ConversationList,
    initials,
} from "#/blocks/communication-02/components/conversation-list";
import { MessageThread } from "#/blocks/communication-02/components/message-thread";
import { injectNarrow } from "#/blocks/communication-02/components/use-narrow";
import {
    type Attachment,
    awaitReply,
    CONVERSATIONS,
    type Conversation,
    sendMessage,
} from "#/blocks/communication-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { AVATAR } from "#/ui/avatar";
import { TOOLTIP } from "#/ui/tooltip";

// Communication 02 — a chat: the conversations beside the open one's
// thread and composer. Enter sends, Shift+Enter starts a new line, the
// paperclip attaches files as chips; after a message the other person
// types (the indicator) and answers. Opening a conversation reads it.
// Narrower than 720px the list and the thread are one view at a time, with
// a way back. Everything runs on the fixtures in `data.ts`.
//
// A component on the consumer's element (`<div fuiCommunication02>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: a unique id per heading. */
let ids = 0;

@Component({
    selector: "[fuiCommunication02]",
    imports: [
        NgTemplateOutlet,
        CLICKABLE,
        TEXT,
        AVATAR,
        TOOLTIP,
        LucideArrowLeft,
        Composer,
        ConversationList,
        MessageThread,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-template #list>
            <nav [attr.aria-labelledby]="listTitle" [class]="nav">
                <h2 #listHeading fuiTextHeading [id]="listTitle" tabindex="-1" [class]="listHeadingClass">Conversations</h2>
                <ul
                    fuiConversationList
                    [conversations]="conversations()"
                    [open]="narrow() ? null : openId()"
                    (choose)="openConversation($event)"
                ></ul>
            </nav>
        </ng-template>
        <ng-template #thread>
            @if (open(); as open) {
                <section [attr.aria-labelledby]="threadTitle" [class]="section">
                    <header [class]="threadHeader">
                        @if (narrow()) {
                            <ng-container fuiTooltipRoot>
                                <button
                                    fuiTooltipTrigger
                                    fuiClickableButton
                                    variant="ghost"
                                    shape="square"
                                    size="sm"
                                    aria-label="Back to conversations"
                                    (click)="back()"
                                >
                                    <svg lucideArrowLeft [class]="backIcon"></svg>
                                </button>
                                <ng-template fuiTooltipContent>Back to conversations</ng-template>
                            </ng-container>
                        }
                        <span fuiAvatarRoot aria-hidden="true">
                            <span fuiAvatarFallback>{{ initials(open.name) }}</span>
                        </span>
                        <div [class]="who">
                            <h2 #threadHeading fuiTextHeading [id]="threadTitle" tabindex="-1" [class]="threadHeadingClass">{{ open.name }}</h2>
                            <span [class]="status">{{ open.online ? "Online" : "Offline" }}</span>
                        </div>
                    </header>
                    <div [class]="scroller">
                        <div fuiMessageThread [conversation]="open" [typing]="typing() === open.id"></div>
                    </div>
                    <div [class]="composerBox">
                        @for (draft of [open.id]; track draft) {
                            <div fuiComposer [to]="open.name" (sent)="send($event.text, $event.attachments)"></div>
                        }
                    </div>
                </section>
            }
        </ng-template>

        <header [class]="header">
            <h1 fuiTextHeading>Chat</h1>
            <p [class]="summaryClass">{{ summary() }}</p>
        </header>
        <div [class]="panel">
            @if (narrow()) {
                @if (reading() && open()) {
                    <div [class]="threadPane"><ng-container [ngTemplateOutlet]="thread" /></div>
                } @else {
                    <div [class]="narrowList"><ng-container [ngTemplateOutlet]="list" /></div>
                }
            } @else {
                <div [class]="listPane"><ng-container [ngTemplateOutlet]="list" /></div>
                <div [class]="threadPane"><ng-container [ngTemplateOutlet]="thread" /></div>
            }
        </div>
    `,
})
export class Communication02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header = "flex flex-col gap-1";
    protected readonly summaryClass = "text-sm text-palette-accent/85";
    protected readonly panel = foundation.panel({
        class: "flex min-h-0 flex-1 overflow-hidden",
    });
    protected readonly threadPane = "min-w-0 flex-1";
    protected readonly narrowList = "flex-1 overflow-y-auto p-2";
    protected readonly listPane =
        "w-72 shrink-0 overflow-y-auto border-e border-palette-line p-2";
    protected readonly nav = "flex flex-col gap-3";
    protected readonly listHeadingClass = "px-2 text-base outline-none";
    protected readonly section = "flex h-full min-h-0 flex-col";
    protected readonly threadHeader =
        "flex items-center gap-3 border-b border-palette-line p-3";
    protected readonly backIcon = "rtl:-scale-x-100";
    protected readonly who = "flex flex-col";
    protected readonly threadHeadingClass = "text-base outline-none";
    protected readonly status = "text-xs text-palette-accent/85";
    protected readonly scroller = "min-h-0 flex-1 overflow-y-auto p-3";
    protected readonly composerBox = "border-t border-palette-line p-3";
    protected readonly initials = initials;

    protected readonly narrow = injectNarrow(720);
    protected readonly listTitle = `communication-02-list-${++ids}`;
    protected readonly threadTitle = `communication-02-thread-${ids}`;
    // Replaced, never mutated: a reply reads the conversation as it was
    // when the message was sent.
    protected readonly conversations = signal<Conversation[]>(CONVERSATIONS);
    protected readonly openId = signal<string>(CONVERSATIONS[0]?.id ?? "");
    protected readonly typing = signal<string | null>(null);
    // Narrow, whether the thread is shown instead of the list; the view's
    // heading takes the focus when it changes.
    protected readonly reading = signal(false);
    private readonly listHeading =
        viewChild<ElementRef<HTMLHeadingElement>>("listHeading");
    private readonly threadHeading =
        viewChild<ElementRef<HTMLHeadingElement>>("threadHeading");
    private readonly injector = inject(Injector);
    // The other people's pending answers, cancelled if the block goes away.
    private readonly pending: (() => void)[] = [];
    private mounted = true;

    protected readonly open = computed(() =>
        this.conversations().find((one) => one.id === this.openId()),
    );
    private readonly unread = computed(() =>
        this.conversations().reduce((sum, one) => sum + one.unread, 0),
    );
    protected readonly summary = computed(() => {
        const unread = this.unread();
        return unread === 0
            ? "You are all caught up."
            : `${unread} unread ${unread === 1 ? "message" : "messages"}.`;
    });

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            this.mounted = false;
            for (const cancel of this.pending) cancel();
        });
        // The first conversation is open from the start: it is read.
        const first = this.openId();
        if (first) this.update(first, (one) => ({ ...one, unread: 0 }));
    }

    private update(id: string, change: (one: Conversation) => Conversation) {
        this.conversations.update((all) =>
            all.map((one) => (one.id === id ? change(one) : one)),
        );
    }

    /** Narrow, the view changes and its heading takes the focus. */
    private show(reading: boolean) {
        const moved = this.narrow();
        this.reading.set(reading);
        if (!moved) return;
        afterNextRender(
            () =>
                (reading
                    ? this.threadHeading()
                    : this.listHeading()
                )?.nativeElement.focus(),
            { injector: this.injector },
        );
    }

    protected openConversation(conversation: Conversation) {
        this.openId.set(conversation.id);
        this.update(conversation.id, (one) => ({ ...one, unread: 0 }));
        this.show(true);
    }

    protected back() {
        this.show(false);
    }

    protected async send(text: string, attachments: Attachment[]) {
        const open = this.open();
        if (!open) return;
        const id = open.id;
        const now = () => new Date().toISOString().slice(0, 16);
        this.update(id, (one) => ({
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
        if (!this.mounted) return;
        this.pending.push(
            awaitReply(
                open,
                () => this.typing.set(id),
                (answer) => {
                    this.typing.update((current) =>
                        current === id ? null : current,
                    );
                    // Whether it is on screen when it lands (narrow, the
                    // list may be shown instead).
                    const showing = !this.narrow() || this.reading();
                    this.update(id, (one) => ({
                        ...one,
                        unread:
                            id === this.openId() && showing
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
}
