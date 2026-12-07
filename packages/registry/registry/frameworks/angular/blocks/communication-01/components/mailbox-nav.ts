import { Component, input, output } from "@angular/core";
import {
    LucideArchive,
    LucideDynamicIcon,
    type LucideIcon,
    LucideInbox,
    LucideSend,
    LucideStar,
} from "@lucide/angular";
import {
    inMailbox,
    MAILBOXES,
    type MailboxId,
    type Message,
} from "#/blocks/communication-01/data";
import { menu } from "#/families/menu";

const ICONS: Record<MailboxId, LucideIcon> = {
    inbox: LucideInbox,
    starred: LucideStar,
    sent: LucideSend,
    archive: LucideArchive,
};

// The mailboxes, each with its unread count; the open one is the set's
// current item. The host is the `<ul>` (`<ul fuiMailboxNav>`).
@Component({
    selector: "[fuiMailboxNav]",
    imports: [LucideDynamicIcon],
    host: { class: "flex flex-col gap-0.5" },
    template: `
        @for (box of mailboxes; track box.id) {
            <li>
                <button
                    type="button"
                    [attr.aria-current]="box.id === mailbox() || null"
                    [class]="navItem"
                    (click)="mailboxChange.emit(box.id)"
                >
                    <svg [lucideIcon]="icons[box.id]" aria-hidden="true"></svg>
                    <span [class]="label">{{ box.label }}</span>
                    @if (unread(box.id); as unreadCount) {
                        <span [class]="count"
                            >{{ unreadCount }}<span [class]="hidden"> unread</span></span
                        >
                    }
                </button>
            </li>
        }
    `,
})
export class MailboxNav {
    readonly messages = input.required<readonly Message[]>();
    readonly mailbox = input.required<MailboxId>();
    /** A mailbox was chosen (React's `onMailboxChange`). */
    readonly mailboxChange = output<MailboxId>();
    protected readonly mailboxes = MAILBOXES;
    protected readonly icons = ICONS;
    protected readonly navItem = menu.navItem();
    protected readonly label = "flex-1";
    protected readonly count = "text-xs tabular-nums text-palette-accent/85";
    protected readonly hidden = "sr-only";

    /** The mailbox's unread messages: 0 hides the count. */
    protected unread(id: MailboxId): number {
        return inMailbox(this.messages(), id).filter(
            (message) => message.unread,
        ).length;
    }
}
