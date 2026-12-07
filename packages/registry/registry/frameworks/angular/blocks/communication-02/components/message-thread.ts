import {
    afterRenderEffect,
    Component,
    computed,
    type ElementRef,
    input,
    viewChild,
} from "@angular/core";
import { LucidePaperclip } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { formatTime } from "#/blocks/communication-02/components/conversation-list";
import type { ChatMessage, Conversation } from "#/blocks/communication-02/data";
import { cn } from "#/lib/cn";

const kilobytes = new Intl.NumberFormat("en", {
    notation: "compact",
    style: "unit",
    unit: "byte",
    unitDisplay: "narrow",
});

// The conversation's messages, oldest first: the reader's at the inline
// end on the neutral fill, the other person's at the start on `soft`, each
// with its attachments and time. While the other person types, a line says
// so (a polite live region, so a screen reader hears it too). The thread
// keeps its newest message in view. The host is the column
// (`<div fuiMessageThread>`).
@Component({
    selector: "[fuiMessageThread]",
    imports: [Badge, LucidePaperclip],
    host: { class: "flex flex-col gap-3" },
    template: `
        <ol aria-label="Messages" [class]="list">
            @for (message of conversation().messages; track message.id) {
                <li [class]="bubble(message)">
                    <span [class]="hidden">{{ message.from === null ? "You" : message.from }}:</span>
                    @if (message.text) {
                        <p [class]="body(message)">{{ message.text }}</p>
                    }
                    @if (message.attachments.length > 0) {
                        <ul aria-label="Attachments" [class]="files">
                            @for (file of message.attachments; track file.id) {
                                <li [class]="fileItem">
                                    <span fuiBadge variant="outline" [class]="chip">
                                        <svg lucidePaperclip aria-hidden="true"></svg>
                                        <span [class]="fileName">{{ file.name }}</span>
                                        <span [class]="fileSize">{{ size(file.size) }}</span>
                                    </span>
                                </li>
                            }
                        </ul>
                    }
                    <span [class]="sent">{{ formatTime(message.sent) }}</span>
                </li>
            }
        </ol>
        <div aria-live="polite" [class]="live">
            @if (typing()) {
                <span [class]="typingLine">
                    <span aria-hidden="true" [class]="dots">
                        <span [class]="dot"></span>
                        <span [class]="dot"></span>
                        <span [class]="dot"></span>
                    </span>
                    {{ conversation().name }} is typing…
                </span>
            }
        </div>
        <div #end></div>
    `,
})
export class MessageThread {
    readonly conversation = input.required<Conversation>();
    readonly typing = input.required<boolean>();
    protected readonly list = "flex flex-col gap-3";
    protected readonly hidden = "sr-only";
    protected readonly files = "flex flex-wrap gap-1";
    protected readonly fileItem = "flex";
    protected readonly chip = "gap-1.5";
    protected readonly fileName = "break-all";
    protected readonly fileSize = "font-normal text-palette-accent/85";
    protected readonly sent = "text-xs text-palette-accent/85";
    protected readonly live = "min-h-5 text-xs";
    protected readonly typingLine =
        "flex items-center gap-2 text-palette-accent/85";
    protected readonly dots = "flex gap-0.5";
    protected readonly dot =
        "size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85";
    protected readonly formatTime = formatTime;
    private readonly end = viewChild.required<ElementRef<HTMLElement>>("end");
    private readonly count = computed(
        () => this.conversation().messages.length,
    );

    constructor() {
        // A new message or the typing line scrolls.
        afterRenderEffect(() => {
            this.count();
            this.typing();
            this.end().nativeElement.scrollIntoView({ block: "nearest" });
        });
    }

    protected bubble(message: ChatMessage): string {
        return cn(
            "flex max-w-[85%] flex-col gap-1",
            message.from === null ? "items-end self-end" : "items-start",
        );
    }

    protected body(message: ChatMessage): string {
        return cn(
            "whitespace-pre-line break-words rounded-lg px-3 py-2 text-sm",
            message.from === null
                ? "palette-neutral bg-palette-base text-palette-contrast"
                : "bg-palette-soft",
        );
    }

    protected size(bytes: number): string {
        return kilobytes.format(bytes);
    }
}
