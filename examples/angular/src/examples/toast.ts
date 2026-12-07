import { Component } from "@angular/core";
import {
    LucideCircleAlert,
    LucideCircleCheck,
    LucideCloudUpload,
    LucideInfo,
} from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { createToastManager, TOAST } from "#/components/ui/toast";

// An editor's notifications: saving shows a toast with an Undo action,
// publishing shows one that waits for the upload and then says how it went,
// and losing the connection is announced assertively. The stack sits in the
// corner; hovering it (or F6) spreads it out and pauses the timers. A toast
// is a neutral card: its status is only the palette class on its icon.
// The last row shows the same toast with each status palette.
const STATUSES = [
    { palette: "palette-neutral", icon: LucideInfo },
    { palette: "palette-green", icon: LucideCircleCheck },
    { palette: "palette-blue", icon: LucideCloudUpload },
    { palette: "palette-orange", icon: LucideCircleAlert },
    { palette: "palette-danger", icon: LucideCircleAlert },
];

// The queue is made here and handed to the Provider (as in the Vue example):
// the buttons beside the stack add to it, and inside the Provider,
// injectToastManager() reads it too.
@Component({
    selector: "example-toast",
    imports: [CLICKABLE, TOAST],
    host: { class: "contents" },
    template: `
        <div class="palette-surface bg-palette-base text-palette-contrast">
            <ng-container fuiToastProvider [toastManager]="toasts">
                <div class="flex flex-col items-start gap-4">
                    <div class="flex flex-wrap gap-2">
                        <button fuiClickableButton class="palette-neutral" (click)="saveDraft()">Save draft</button>
                        <button fuiClickableButton variant="outline" (click)="publish()">Publish</button>
                        <button fuiClickableButton variant="outline" (click)="goOffline()">Go offline</button>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                        <div class="flex flex-wrap gap-2">
                            @for (status of statuses; track status.palette) {
                                <button fuiClickableButton variant="outline" size="sm" (click)="show(status)">
                                    {{ status.palette.replace("palette-", "") }}
                                </button>
                            }
                        </div>
                    </div>
                </div>
                <div fuiToastTemplateSimple></div>
            </ng-container>
        </div>
    `,
})
export default class ToastExample {
    // Untyped: the Provider's [toastManager] takes a ToastManager<unknown>,
    // which a createToastManager<ToastData>() is not assignable to.
    protected readonly toasts = createToastManager();
    protected readonly statuses = STATUSES;

    protected saveDraft(): void {
        this.toasts.add({
            title: "Draft saved",
            description: "Your changes to “Q3 report” were saved.",
            data: {
                icon: LucideCircleCheck,
                palette: "palette-green",
                action: { label: "Undo" },
            },
        });
    }

    protected publish(): void {
        this.toasts.promise(
            new Promise((resolve) => setTimeout(resolve, 1500)),
            {
                loading: {
                    title: "Publishing…",
                    description: "Uploading 3 files.",
                    data: { icon: LucideCloudUpload, palette: "palette-blue" },
                },
                success: {
                    title: "Published",
                    description: "The report is live.",
                    data: { icon: LucideCircleCheck, palette: "palette-green" },
                },
                error: {
                    title: "Publishing failed",
                    data: {
                        icon: LucideCircleAlert,
                        palette: "palette-danger",
                    },
                },
            },
        );
    }

    protected goOffline(): void {
        this.toasts.add({
            title: "Connection lost",
            description: "Retrying in 5 seconds.",
            priority: "high",
            data: { icon: LucideCircleAlert, palette: "palette-danger" },
        });
    }

    protected show(status: (typeof STATUSES)[number]): void {
        this.toasts.add({
            title: status.palette,
            description: "The icon carries the palette.",
            data: { icon: status.icon, palette: status.palette },
        });
    }
}
