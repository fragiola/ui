import { Component, computed, input, output } from "@angular/core";
import { LucideMail } from "@lucide/angular";
import { type Message, TODAY } from "#/blocks/communication-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { EMPTY } from "#/ui/empty";
import { FIELD } from "#/ui/field";
import { SEARCH_FIELD } from "#/ui/search-field";
import { TABS } from "#/ui/tabs";

export type Show = "all" | "unread";

const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
});
const date = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** When a message came: the time today, else the day. */
export function formatWhen(iso: string): string {
    const when = new Date(iso);
    return iso.startsWith(TODAY) ? time.format(when) : date.format(when);
}

/** A message's first line, cut at a word to about 80 characters. */
function preview(message: Message): string {
    const line = message.body.find((one) => one.length > 20) ?? "";
    if (line.length <= 80) return line;
    return `${line.slice(0, line.lastIndexOf(" ", 80))}…`;
}

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-start text-sm transition-colors duration-150",
);

// A mailbox's messages: the search (sender, subject or text), the All and
// Unread tabs, then one button per message, its sender, time, subject and
// first line; an unread one is marked (a dot, and "unread" for a screen
// reader). The open message is the set's current item. The host renders no
// box of its own (`<div fuiMessageList>`, the column).
@Component({
    selector: "[fuiMessageList]",
    imports: [EMPTY, FIELD, SEARCH_FIELD, TABS, LucideMail],
    host: { class: "flex flex-col gap-3" },
    template: `
        <div fuiFieldRow>
            <div fuiSearchFieldRoot [value]="query()" (valueChange)="queryChange.emit($event)">
                <span fuiSearchFieldIcon></span>
                <input fuiSearchFieldInput aria-label="Search mail" placeholder="Search mail…" />
                <button fuiSearchFieldClearButton aria-label="Clear search"></button>
            </div>
        </div>
        <div fuiTabsRoot [value]="show()" (valueChange)="pick($event)">
            <div fuiTabsList>
                <button fuiTabsTab value="all">All</button>
                <button fuiTabsTab value="unread">Unread</button>
                <span fuiTabsIndicator></span>
            </div>
            @for (panel of panels(); track panel.value) {
                <div fuiTabsPanel [value]="panel.value">
                    @if (panel.shown.length === 0) {
                        <div fuiEmptyRoot>
                            <div fuiEmptyHeader>
                                <span fuiEmptyIcon><svg lucideMail></svg></span>
                                <h3 fuiEmptyTitle>No messages</h3>
                                <p fuiEmptyDescription>{{ text() ? "Nothing matches this search." : "You are all caught up." }}</p>
                            </div>
                        </div>
                    } @else {
                        <ul [class]="list">
                            @for (message of panel.shown; track message.id) {
                                <li>
                                    <button
                                        type="button"
                                        [attr.aria-current]="message.id === open() || null"
                                        [class]="item"
                                        (click)="choose.emit(message)"
                                    >
                                        <span [class]="top">
                                            @if (message.unread) {
                                                <span aria-hidden="true" [class]="dot"></span>
                                            }
                                            <span [class]="message.unread ? fromUnread : from"
                                                >{{ message.from.name
                                                }}@if (message.unread) {<span [class]="hidden">, unread</span>}</span
                                            >
                                            <span [class]="when">{{ formatWhen(message.sent) }}</span>
                                        </span>
                                        <span [class]="subject">{{ message.subject }}</span>
                                        <span [class]="secondary">{{ preview(message) }}</span>
                                    </button>
                                </li>
                            }
                        </ul>
                    }
                </div>
            }
        </div>
    `,
})
export class MessageList {
    readonly messages = input.required<readonly Message[]>();
    /** The open message's id. */
    readonly open = input.required<string | null>();
    readonly query = input.required<string>();
    readonly show = input.required<Show>();
    /** The search changed (React's `onQueryChange`). */
    readonly queryChange = output<string>();
    /** A tab was chosen (React's `onShowChange`). */
    readonly showChange = output<Show>();
    /** A message was chosen (React's `onOpen`; `open` is the input). */
    readonly choose = output<Message>();
    protected readonly item = item;
    protected readonly list = "flex flex-col gap-0.5";
    protected readonly top = "flex items-center gap-2";
    protected readonly dot =
        "palette-blue size-2 shrink-0 rounded-full bg-palette-base";
    protected readonly from = "flex-1";
    protected readonly fromUnread = "flex-1 font-semibold";
    protected readonly hidden = "sr-only";
    protected readonly when = "shrink-0 text-xs text-palette-accent/85";
    protected readonly subject = "font-medium";
    protected readonly secondary = "text-palette-accent/85";
    protected readonly formatWhen = formatWhen;
    protected readonly preview = preview;

    protected readonly text = computed(() => {
        const query = this.query();
        return query.trim().toLowerCase();
    });
    private readonly found = computed(() => {
        const text = this.text();
        return this.messages().filter(
            (message) =>
                !text ||
                message.from.name.toLowerCase().includes(text) ||
                message.subject.toLowerCase().includes(text) ||
                message.body.some((line) => line.toLowerCase().includes(text)),
        );
    });
    // Each tab's panel and its messages.
    protected readonly panels = computed(() => [
        { value: "all", shown: this.found() },
        {
            value: "unread",
            // the open message stays while it is read
            shown: this.found().filter(
                (message) => message.unread || message.id === this.open(),
            ),
        },
    ]);

    protected pick(value: unknown) {
        this.showChange.emit(value as Show);
    }
}
