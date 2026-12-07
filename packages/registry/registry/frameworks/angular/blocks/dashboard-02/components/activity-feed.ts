import { Component, signal } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { ACTIVITY } from "#/blocks/dashboard-02/data";
import { AVATAR } from "#/ui/avatar";
import { CARD, CardRoot } from "#/ui/card";

// What the team did lately, newest first: the latest four, and the rest
// behind "Show all" (the button says how many more there are, and toggles
// back). The host is the card (`<div fuiActivityFeed>`).
const FIRST = 4;

@Component({
    selector: "[fuiActivityFeed]",
    imports: [CARD, AVATAR, CLICKABLE],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle>Activity</h2>
            <p fuiCardDescription>Deploys, alerts and changes.</p>
        </div>
        <div fuiCardContent>
            <ol [class]="list">
                @for (event of shown(); track event.id) {
                    <li [class]="item">
                        <span fuiAvatarRoot [class]="avatar">
                            <span fuiAvatarFallback>{{ event.initials }}</span>
                        </span>
                        <p [class]="text">
                            <span>
                                <span [class]="who">{{ event.who }}</span>{{ " " }}<span [class]="what">{{ event.what }}</span>
                            </span>
                            <span [class]="when">{{ event.when }}</span>
                        </p>
                    </li>
                }
            </ol>
        </div>
        <div fuiCardFooter>
            <button
                fuiClickableButton
                variant="outline"
                size="sm"
                [attr.aria-expanded]="all()"
                (click)="all.set(!all())"
            >
                {{ all() ? "Show less" : "Show all (" + (total - first) + " more)" }}
            </button>
        </div>
    `,
})
export class ActivityFeed {
    protected readonly list = "flex flex-col gap-4";
    protected readonly item = "flex items-start gap-3";
    protected readonly avatar = "size-8";
    protected readonly text = "flex min-w-0 flex-col gap-0.5";
    protected readonly who = "font-medium";
    protected readonly what = "text-palette-accent/85";
    protected readonly when = "text-xs text-palette-accent/85";
    protected readonly all = signal(false);
    protected readonly total = ACTIVITY.length;
    protected readonly first = FIRST;
    protected shown() {
        return this.all() ? ACTIVITY : ACTIVITY.slice(0, FIRST);
    }
}
