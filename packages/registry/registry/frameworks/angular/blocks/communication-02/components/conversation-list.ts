import { Component, input, output } from "@angular/core";
import { Badge } from "#/atoms/badge";
import { type Conversation, TODAY } from "#/blocks/communication-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { AVATAR } from "#/ui/avatar";

export const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
});

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** When a message was sent: "9:12 AM" today, else "Nov 27". */
export const formatTime = (iso: string) =>
    iso.startsWith(TODAY)
        ? time.format(new Date(iso))
        : day.format(new Date(iso));

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full items-center gap-3 rounded-md px-2 py-2 text-start text-sm transition-colors duration-150",
);

// The conversations: the person (a dot while they are online), the last
// message and its time, and how many are unread. The open one is the set's
// current item. The host is the `<ul>` (`<ul fuiConversationList>`).
@Component({
    selector: "[fuiConversationList]",
    imports: [Badge, AVATAR],
    host: { class: "flex flex-col gap-0.5" },
    template: `
        @for (conversation of conversations(); track conversation.id) {
            <li>
                <button
                    type="button"
                    [attr.aria-current]="conversation.id === open() || null"
                    [class]="item"
                    (click)="choose.emit(conversation)"
                >
                    <span aria-hidden="true" [class]="person">
                        <span fuiAvatarRoot>
                            <span fuiAvatarFallback>{{ initials(conversation.name) }}</span>
                        </span>
                        @if (conversation.online) {
                            <span aria-hidden="true" [class]="dot"></span>
                        }
                    </span>
                    <span [class]="text">
                        <span [class]="row">
                            <span [class]="name"
                                >{{ conversation.name
                                }}@if (conversation.online) {<span [class]="hidden">, online</span>}</span
                            >
                            @if (conversation.messages.at(-1); as last) {
                                <span [class]="when">{{ formatTime(last.sent) }}</span>
                            }
                        </span>
                        <span [class]="row">
                            <span [class]="preview">{{ lastText(conversation) }}</span>
                            @if (conversation.unread > 0) {
                                <span fuiBadge variant="solid" [class]="count"
                                    >{{ conversation.unread }}<span [class]="hidden"> unread</span></span
                                >
                            }
                        </span>
                    </span>
                </button>
            </li>
        }
    `,
})
export class ConversationList {
    readonly conversations = input.required<readonly Conversation[]>();
    /** The open conversation's id, or `null` when none is the current item. */
    readonly open = input.required<string | null>();
    /** A conversation was chosen (React's `onOpen`). */
    readonly choose = output<Conversation>();
    protected readonly item = item;
    protected readonly person = "relative shrink-0";
    protected readonly dot =
        "palette-green absolute end-0 bottom-0 size-2.5 rounded-full bg-palette-base";
    protected readonly text = "flex min-w-0 flex-1 flex-col";
    protected readonly row = "flex items-center gap-2";
    protected readonly name = "flex-1 font-medium";
    protected readonly hidden = "sr-only";
    protected readonly when = "shrink-0 text-xs text-palette-accent/85";
    protected readonly preview =
        "min-w-0 flex-1 break-words text-palette-accent/85";
    protected readonly count = "palette-blue shrink-0 tabular-nums";
    protected readonly initials = initials;
    protected readonly formatTime = formatTime;
    protected lastText(conversation: Conversation): string {
        const last = conversation.messages.at(-1);
        return last
            ? `${last.from ? "" : "You: "}${last.text || "Sent an attachment"}`
            : "No messages yet";
    }
}
