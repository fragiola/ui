import {
    Component,
    computed,
    type ElementRef,
    input,
    viewChild,
} from "@angular/core";
import { LucideMailOpen } from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import { formatWhen } from "#/blocks/communication-01/components/message-list";
import { ReplyComposer } from "#/blocks/communication-01/components/reply-composer";
import type { Message, Person } from "#/blocks/communication-01/data";
import { AVATAR } from "#/ui/avatar";
import { EMPTY } from "#/ui/empty";
import { Separator } from "#/ui/separator";

const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

/** Who wrote it and when, above the message and each reply. */
@Component({
    selector: "[fuiSender]",
    imports: [AVATAR],
    host: { class: "flex items-center gap-3" },
    template: `
        <span fuiAvatarRoot aria-hidden="true">
            <span fuiAvatarFallback>{{ initials(from().name) }}</span>
        </span>
        <div [class]="who">
            <span [class]="name">{{ from().name }}</span>
            <span [class]="email">{{ from().email }}</span>
        </div>
        <span [class]="when">{{ formatWhen(sent()) }}</span>
    `,
})
class Sender {
    readonly from = input.required<Person>();
    readonly sent = input.required<string>();
    protected readonly who = "flex min-w-0 flex-1 flex-col";
    protected readonly name = "text-sm font-medium";
    protected readonly email = "break-all text-xs text-palette-accent/85";
    protected readonly when = "shrink-0 text-xs text-palette-accent/85";
    protected readonly initials = initials;
    protected readonly formatWhen = formatWhen;
}

/** React's useId: a unique id per subject. */
let ids = 0;

// The open message: its subject (the heading, focusable so a narrow view
// can move the keyboard to it: `focus()`), its sender and text, the replies
// so far, and the reply composer. Nothing open, it says how to open one.
// React's `back` is the content projected with `[back]` (`<button back>`);
// `reply` is a function input (React's `onReply`) the composer awaits. The
// host renders no box of its own.
@Component({
    selector: "[fuiMessageReader]",
    imports: [
        TEXT,
        AVATAR,
        EMPTY,
        Separator,
        ReplyComposer,
        Sender,
        LucideMailOpen,
    ],
    host: { class: "contents" },
    template: `
        @if (message(); as message) {
            <article [attr.aria-labelledby]="subjectId" [class]="article">
                <ng-content select="[back]" />
                <h2 #heading fuiTextHeading [id]="subjectId" tabindex="-1" [class]="headingClass">{{ message.subject }}</h2>
                <div fuiSender [from]="message.from" [sent]="message.sent"></div>
                <div [class]="body">
                    <!-- the paragraphs never move: their place keys them -->
                    @for (paragraph of message.body; track $index) {
                        <p>{{ paragraph }}</p>
                    }
                </div>
                @if (message.replies.length > 0) {
                    <ol aria-label="Replies" [class]="replies">
                        @for (reply of message.replies; track reply.id) {
                            <li [class]="replyClass">
                                <div fuiSeparator></div>
                                <div fuiSender [from]="reply.from" [sent]="reply.sent"></div>
                                <p [class]="replyBody">{{ reply.body }}</p>
                            </li>
                        }
                    </ol>
                }
                <div fuiSeparator></div>
                @for (draft of [message.id]; track draft) {
                    <div fuiReplyComposer [to]="message.from.name" [send]="send()"></div>
                }
            </article>
        } @else {
            <div fuiEmptyRoot [class]="emptyClass">
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon><svg lucideMailOpen></svg></span>
                    <h3 fuiEmptyTitle>No message open</h3>
                    <p fuiEmptyDescription>Choose a message to read it here.</p>
                </div>
            </div>
        }
    `,
})
export class MessageReader {
    readonly message = input.required<Message | null>();
    /** Sends a reply to the message; the composer waits on it (React's `onReply`). */
    readonly reply =
        input.required<(message: Message, body: string) => Promise<void>>();
    protected readonly subjectId = `communication-01-subject-${++ids}`;
    protected readonly article = "flex flex-col gap-4";
    protected readonly headingClass = "text-lg outline-none";
    protected readonly body = "flex flex-col gap-3 text-sm";
    protected readonly replies = "flex flex-col gap-4";
    protected readonly replyClass = "flex flex-col gap-3";
    protected readonly replyBody = "whitespace-pre-line text-sm";
    protected readonly emptyClass = "h-full";
    private readonly heading =
        viewChild<ElementRef<HTMLHeadingElement>>("heading");

    /** The composer's send, for the message open when it was written. */
    protected readonly send = computed(() => {
        const message = this.message();
        const reply = this.reply();
        return async (body: string) => {
            if (message) await reply(message, body);
        };
    });

    /** Moves the keyboard to the subject (a narrow view's new pane). */
    focus() {
        this.heading()?.nativeElement.focus();
    }
}
