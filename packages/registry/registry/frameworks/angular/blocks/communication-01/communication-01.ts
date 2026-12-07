import { NgTemplateOutlet } from "@angular/common";
import {
    afterNextRender,
    Component,
    computed,
    type ElementRef,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    LucideArrowLeft,
    LucideCircleCheck,
    LucideInbox,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { MailboxNav } from "#/blocks/communication-01/components/mailbox-nav";
import {
    MessageList,
    type Show,
} from "#/blocks/communication-01/components/message-list";
import { MessageReader } from "#/blocks/communication-01/components/message-reader";
import { injectNarrow } from "#/blocks/communication-01/components/use-narrow";
import {
    inMailbox,
    MAILBOXES,
    type MailboxId,
    ME,
    MESSAGES,
    type Message,
    sendReply,
} from "#/blocks/communication-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { SPLITTER } from "#/ui/splitter";
import { createToastManager, TOAST, type ToastData } from "#/ui/toast";

// Communication 01 — an inbox in three Splitter panes: the mailboxes, the
// mailbox's messages (a search and the All and Unread tabs), and the open
// message with its replies and a reply composer. Drag a rule, or Tab onto
// it and use the arrows; the mailboxes collapse. Opening a message marks
// it read; a reply lands in the thread and ends in a toast. Narrower than
// 860px the panes become one view at a time, with a way back.
//
// A component on the consumer's element (`<div fuiCommunication01>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Pane = "mailboxes" | "messages" | "message";

/** React's useId: a unique id per heading. */
let ids = 0;

@Component({
    selector: "[fuiCommunication01]",
    imports: [
        NgTemplateOutlet,
        CLICKABLE,
        TEXT,
        SPLITTER,
        TOAST,
        LucideArrowLeft,
        LucideInbox,
        MailboxNav,
        MessageList,
        MessageReader,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <ng-template #mailboxes>
                <nav [attr.aria-labelledby]="boxesTitle" [class]="column">
                    @if (narrow()) {
                        <button fuiClickableButton variant="ghost" size="sm" [class]="backClass" (click)="go('messages')">
                            <svg lucideArrowLeft [class]="backIcon"></svg>{{ label() }}
                        </button>
                    }
                    <h2 #mailboxesHeading fuiTextHeading [id]="boxesTitle" tabindex="-1" [class]="boxesHeading">Mailboxes</h2>
                    <ul fuiMailboxNav [messages]="messages()" [mailbox]="mailbox()" (mailboxChange)="changeMailbox($event)"></ul>
                </nav>
            </ng-template>
            <ng-template #list>
                <section [attr.aria-labelledby]="listTitle" [class]="column">
                    <div [class]="listHeader">
                        @if (narrow()) {
                            <button fuiClickableButton variant="outline" size="sm" (click)="go('mailboxes')">
                                <svg lucideInbox></svg>Mailboxes
                            </button>
                        }
                        <h2 #messagesHeading fuiTextHeading [id]="listTitle" tabindex="-1" [class]="listHeading">{{ label() }}</h2>
                    </div>
                    <div
                        fuiMessageList
                        [messages]="shown()"
                        [open]="openId()"
                        [query]="search()"
                        [show]="show()"
                        (queryChange)="search.set($event)"
                        (showChange)="show.set($event)"
                        (choose)="openMessage($event)"
                    ></div>
                </section>
            </ng-template>
            <ng-template #reader>
                <div fuiMessageReader [message]="open()" [reply]="reply">
                    @if (narrow()) {
                        <button back fuiClickableButton variant="ghost" size="sm" [class]="backClass" (click)="go('messages')">
                            <svg lucideArrowLeft [class]="backIcon"></svg>{{ label() }}
                        </button>
                    }
                </div>
            </ng-template>

            <header [class]="header">
                <h1 fuiTextHeading>Mail</h1>
                <p [class]="summaryClass">{{ summary() }}</p>
            </header>
            @if (narrow()) {
                <div [class]="narrowPane">
                    @if (pane() === "mailboxes") {
                        <ng-container [ngTemplateOutlet]="mailboxes" />
                    } @else if (pane() === "message" && open()) {
                        <ng-container [ngTemplateOutlet]="reader" />
                    } @else {
                        <ng-container [ngTemplateOutlet]="list" />
                    }
                </div>
            } @else {
                <div [class]="panel">
                    <div fuiSplitterGroup [class]="group">
                        <div fuiSplitterPanel defaultSize="12rem" minSize="9rem" collapsible>
                            <div [class]="boxesScroll"><ng-container [ngTemplateOutlet]="mailboxes" /></div>
                        </div>
                        <div fuiSplitterSeparator aria-label="Resize the mailboxes">
                            <span fuiSplitterGrip></span>
                        </div>
                        <div fuiSplitterPanel defaultSize="21rem" minSize="15rem">
                            <div [class]="listScroll"><ng-container [ngTemplateOutlet]="list" /></div>
                        </div>
                        <div fuiSplitterSeparator aria-label="Resize the message list">
                            <span fuiSplitterGrip></span>
                        </div>
                        <div fuiSplitterPanel minSize="16rem">
                            <div [class]="readerScroll"><ng-container [ngTemplateOutlet]="reader" /></div>
                        </div>
                    </div>
                </div>
            }
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Communication01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header = "flex flex-col gap-1";
    protected readonly summaryClass = "text-sm text-palette-accent/85";
    protected readonly column = "flex flex-col gap-3";
    protected readonly listHeader = "flex items-center gap-2";
    protected readonly boxesHeading = "px-2 text-base outline-none";
    protected readonly listHeading = "text-base outline-none";
    protected readonly backClass = "self-start";
    protected readonly backIcon = "rtl:-scale-x-100";
    protected readonly narrowPane = "min-h-0 flex-1 overflow-y-auto";
    protected readonly panel = foundation.panel({
        class: "flex min-h-0 flex-1 overflow-hidden",
    });
    protected readonly group = "h-full w-full";
    protected readonly boxesScroll = "h-full overflow-y-auto p-2";
    protected readonly listScroll = "h-full overflow-y-auto p-3";
    protected readonly readerScroll = "h-full overflow-y-auto p-4";

    // The block's own queue, given to its Provider: the block adds toasts
    // from its own class, above the Provider it renders (React's Inbox sits
    // inside it and reads it with `useToastManager`). Untyped: the
    // Provider's [toastManager] takes a ToastManager<unknown>; each toast's
    // data satisfies ToastData.
    protected readonly toasts = createToastManager();
    protected readonly narrow = injectNarrow(860);
    protected readonly listTitle = `communication-01-list-${++ids}`;
    protected readonly boxesTitle = `${this.listTitle}-boxes`;
    // Replaced, never mutated (as React's state).
    protected readonly messages = signal<Message[]>(MESSAGES);
    protected readonly mailbox = signal<MailboxId>("inbox");
    protected readonly search = signal("");
    protected readonly show = signal<Show>("all");
    protected readonly openId = signal<string | null>(null);
    // Narrow, the one pane shown; its heading takes the focus when it
    // changes, so the keyboard lands on the new view.
    protected readonly pane = signal<Pane>("messages");
    private readonly mailboxesHeading =
        viewChild<ElementRef<HTMLHeadingElement>>("mailboxesHeading");
    private readonly messagesHeading =
        viewChild<ElementRef<HTMLHeadingElement>>("messagesHeading");
    private readonly readerPart = viewChild(MessageReader);
    private readonly injector = inject(Injector);

    protected readonly label = computed(
        () =>
            MAILBOXES.find((box) => box.id === this.mailbox())?.label ??
            "Mailbox",
    );
    protected readonly shown = computed(() =>
        inMailbox(this.messages(), this.mailbox()),
    );
    protected readonly open = computed(
        () => this.messages().find((one) => one.id === this.openId()) ?? null,
    );
    protected readonly summary = computed(() => {
        const unread = this.messages().filter(
            (message) => message.mailbox === "inbox" && message.unread,
        ).length;
        return unread === 0
            ? "No unread messages."
            : `${unread} unread in your inbox.`;
    });

    /** Narrow, the pane changes and its heading takes the focus. */
    protected go(next: Pane) {
        const moved = this.narrow();
        this.pane.set(next);
        if (!moved) return;
        afterNextRender(
            () => {
                if (next === "message") this.readerPart()?.focus();
                else
                    (next === "mailboxes"
                        ? this.mailboxesHeading()
                        : this.messagesHeading()
                    )?.nativeElement.focus();
            },
            { injector: this.injector },
        );
    }

    protected changeMailbox(next: MailboxId) {
        this.mailbox.set(next);
        this.openId.set(null);
        this.go("messages");
    }

    protected openMessage(message: Message) {
        this.openId.set(message.id);
        this.messages.update((all) =>
            all.map((one) =>
                one.id === message.id ? { ...one, unread: false } : one,
            ),
        );
        this.go("message");
    }

    protected readonly reply = async (message: Message, body: string) => {
        await sendReply(message.id, body);
        this.messages.update((all) =>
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
        this.toasts.add({
            title: "Reply sent",
            description: `Your reply to ${message.from.name} is on its way.`,
            data: {
                icon: LucideCircleCheck,
                palette: "palette-green",
            } satisfies ToastData,
        });
    };
}
