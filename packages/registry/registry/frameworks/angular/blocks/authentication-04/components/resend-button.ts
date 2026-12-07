import {
    Component,
    computed,
    DestroyRef,
    inject,
    output,
    signal,
} from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { RESEND_SECONDS } from "#/blocks/authentication-04/data";

// Another code, once the countdown has run out: the button stays disabled
// and says how long is left, then sends a code (`resend`, React's
// `onResend`) and starts again. The countdown is not a live region: a
// second-by-second announcement would drown everything else; the button's
// name says it when it is reached. Recreate it (a new `track` key) to start
// the countdown over. A component that renders the button (`contents`).
@Component({
    selector: "[fuiResendButton]",
    imports: [CLICKABLE],
    host: { class: "contents" },
    template: `<button fuiClickableButton type="button" variant="ghost" size="sm" [disabled]="left() > 0" (click)="press()">@if (left() > 0) {<span [class]="clock">Resend code in {{ time() }}</span>} @else {Resend code}</button>`,
})
export class ResendButton {
    readonly resend = output();
    protected readonly left = signal(RESEND_SECONDS);
    protected readonly time = computed(
        () => `0:${String(this.left()).padStart(2, "0")}`,
    );
    protected readonly clock = "tabular-nums";
    private timer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        this.tick();
        inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    }

    protected press(): void {
        this.resend.emit();
        this.left.set(RESEND_SECONDS);
        this.tick();
    }

    private tick(): void {
        clearTimeout(this.timer);
        if (this.left() === 0) return;
        this.timer = setTimeout(() => {
            this.left.update((left) => left - 1);
            this.tick();
        }, 1000);
    }
}
