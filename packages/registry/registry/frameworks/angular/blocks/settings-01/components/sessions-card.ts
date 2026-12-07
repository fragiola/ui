import {
    Component,
    computed,
    ElementRef,
    signal,
    viewChild,
} from "@angular/core";
import {
    LucideCircleCheck,
    LucideLaptop,
    LucideSmartphone,
} from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CLICKABLE } from "#/atoms/clickable";
import { revokeSession, SESSIONS } from "#/blocks/settings-01/data";
import { CARD, CardRoot } from "#/ui/card";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

let next = 0;

// The devices signed in to the account, this one marked current. Revoke
// signs one out (`revokeSession`) and removes its row; "Sign out of other
// sessions" revokes every one but this. The focus goes to the card's title
// once the row that held it is gone. The host is the card
// (`<div fuiSessionsCard>`).
@Component({
    selector: "[fuiSessionsCard]",
    imports: [LucideLaptop, LucideSmartphone, Badge, CLICKABLE, CARD, Spinner],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h3 #title fuiCardTitle [id]="id + '-title'" tabindex="-1" [class]="unringed">Sessions</h3>
            <p fuiCardDescription>Sign out of the devices you do not recognise.</p>
        </div>
        <div fuiCardContent>
            <ul [attr.aria-labelledby]="id + '-title'" [class]="list">
                @for (session of sessions(); track session.id) {
                    <li [class]="row">
                        @if (session.kind === "phone") {
                            <svg lucideSmartphone aria-hidden="true" [class]="icon"></svg>
                        } @else {
                            <svg lucideLaptop aria-hidden="true" [class]="icon"></svg>
                        }
                        <span [class]="details">
                            <span [class]="device">{{ session.device }} · {{ session.place }}</span>
                            <span [class]="meta">{{ session.seen }}</span>
                        </span>
                        @if (session.current) {
                            <span fuiBadge variant="soft" [class]="green">This device</span>
                        } @else {
                            <button
                                fuiClickableButton
                                variant="outline"
                                size="sm"
                                [disabled]="pending() !== undefined"
                                [attr.aria-label]="'Revoke ' + session.device"
                                (click)="revoke([session.id], session.device)"
                            >
                                @if (pending() === session.id) {
                                    <svg fuiSpinner aria-hidden="true"></svg>
                                }
                                Revoke
                            </button>
                        }
                    </li>
                }
            </ul>
        </div>
        @if (others().length > 1) {
            <div fuiCardFooter [class]="actions">
                <button
                    fuiClickableButton
                    variant="ghost"
                    size="sm"
                    [disabled]="pending() !== undefined"
                    (click)="revokeOthers()"
                >
                    @if (pending() === othersKey()) {
                        <svg fuiSpinner aria-hidden="true"></svg>
                    }
                    Sign out of other sessions
                </button>
            </div>
        }
    `,
})
export class SessionsCard {
    protected readonly unringed = "outline-none";
    protected readonly list = "flex flex-col gap-3";
    protected readonly row = "flex items-center gap-3";
    protected readonly icon = "size-icon shrink-0 text-palette-accent/85";
    protected readonly details = "flex min-w-0 flex-1 flex-col";
    protected readonly device = "font-medium break-words";
    protected readonly meta = "text-xs text-palette-accent/85";
    protected readonly green = "palette-green";
    protected readonly actions = "justify-end";
    readonly #toasts = injectToastManager<ToastData>();
    private readonly title = viewChild.required("title", { read: ElementRef });
    protected readonly id = `sessions-${next++}`;
    protected readonly sessions = signal(SESSIONS);
    protected readonly pending = signal<string | undefined>(undefined);
    protected readonly others = computed(() =>
        this.sessions().filter((session) => !session.current),
    );
    protected readonly othersKey = computed(() =>
        this.others()
            .map((session) => session.id)
            .join(),
    );

    protected revokeOthers() {
        this.revoke(
            this.others().map((session) => session.id),
            "Every other device",
        );
    }

    protected async revoke(ids: string[], what: string) {
        this.pending.set(ids.join());
        await Promise.all(ids.map(revokeSession));
        this.pending.set(undefined);
        this.sessions.update((all) =>
            all.filter((session) => !ids.includes(session.id)),
        );
        (this.title().nativeElement as HTMLElement).focus();
        this.#toasts.add({
            title: "Signed out",
            description: `${what} no longer has access.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
