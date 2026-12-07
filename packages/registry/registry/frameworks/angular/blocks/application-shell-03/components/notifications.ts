import { Component, computed, signal } from "@angular/core";
import { LucideBell } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { NOTICES } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { AVATAR } from "#/ui/avatar";
import { POPOVER } from "#/ui/popover";
import { TOOLTIP } from "#/ui/tooltip";

// The bell and its popover: the latest notifications, the unread ones
// marked by a dot (and in their name, for a screen reader). Opening one
// marks it read; "Mark all as read" clears them all. The bell's name says
// how many are unread, and its dot is shown while any are. A component that
// renders the bell and its popover (`contents`).
@Component({
    selector: "[fuiNotifications]",
    // TOOLTIP before POPOVER: on the trigger they share, the later part's
    // data-slot is the element's, and React's is the outermost trigger's.
    imports: [AVATAR, CLICKABLE, LucideBell, TOOLTIP, POPOVER],
    host: { class: "contents" },
    template: `
        <ng-container fuiTooltipRoot>
            <ng-container fuiPopoverRoot>
                <button
                    fuiPopoverTrigger
                    fuiTooltipTrigger
                    fuiClickableButton
                    variant="icon"
                    shape="square"
                    [class]="bell"
                    [attr.aria-label]="label()"
                >
                    <svg lucideBell></svg>
                    @if (unread().size > 0) {
                        <span aria-hidden="true" [class]="bellDot"></span>
                    }
                </button>
                <ng-template fuiPopoverContent align="end" [sideOffset]="4" [showClose]="false" [class]="panel">
                    <div [class]="head">
                        <h2 fuiPopoverTitle>Notifications</h2>
                        <button fuiClickableButton variant="ghost" size="sm" [disabled]="unread().size === 0" (click)="unread.set(none)">Mark all as read</button>
                    </div>
                    <ul [class]="list">
                        @for (notice of notices; track notice.id) {
                            <li>
                                <button type="button" [class]="row" (click)="read(notice.id)">
                                    <span fuiAvatarRoot [class]="avatar">
                                        <span fuiAvatarFallback>{{ notice.initials }}</span>
                                    </span>
                                    <span [class]="text">
                                        <span><span [class]="who">{{ notice.who }}</span>&ngsp;<span [class]="secondary">{{ notice.what }}</span></span>
                                        <span [class]="when">{{ notice.when }}</span>
                                    </span>
                                    @if (unread().has(notice.id)) {
                                        <span aria-hidden="true" [class]="dot"></span>
                                        <span [class]="hidden">, unread</span>
                                    }
                                </button>
                            </li>
                        }
                    </ul>
                </ng-template>
            </ng-container>
            <ng-template fuiTooltipContent>Notifications</ng-template>
        </ng-container>
    `,
})
export class Notifications {
    protected readonly notices = NOTICES;
    protected readonly none: ReadonlySet<string> = new Set();
    protected readonly unread = signal<ReadonlySet<string>>(
        new Set(NOTICES.slice(0, 2).map((notice) => notice.id)),
    );
    protected readonly label = computed(() =>
        this.unread().size
            ? `Notifications, ${this.unread().size} unread`
            : "Notifications",
    );
    protected readonly bell = "relative";
    protected readonly bellDot =
        "palette-danger absolute end-1.5 top-1.5 size-2 rounded-full bg-palette-base";
    protected readonly panel = "w-80 max-w-[calc(100vw-2rem)] p-0";
    protected readonly head =
        "flex items-center justify-between gap-2 border-b border-palette-line p-3";
    protected readonly list = "flex flex-col p-1";
    protected readonly row = foundation.hover({
        class: [
            foundation.focusInset(),
            "flex w-full items-start gap-3 rounded-md p-2 text-start",
        ],
    });
    protected readonly avatar = "size-8";
    protected readonly text = "flex min-w-0 flex-1 flex-col gap-0.5 text-sm";
    protected readonly who = "font-medium";
    protected readonly secondary = "text-palette-accent/85";
    protected readonly when = "text-xs text-palette-accent/85";
    protected readonly dot =
        "palette-blue mt-1.5 size-2 shrink-0 rounded-full bg-palette-base";
    protected readonly hidden = "sr-only";

    protected read(id: string): void {
        this.unread.update((ids) => {
            const next = new Set(ids);
            next.delete(id);
            return next;
        });
    }
}
