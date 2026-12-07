import {
    Component,
    computed,
    ElementRef,
    signal,
    viewChild,
} from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import {
    CODE_LENGTH,
    enableTwoFactor,
    SETUP_KEY,
} from "#/blocks/settings-01/data";
import { CARD, CardRoot } from "#/ui/card";
import { CLIPBOARD } from "#/ui/clipboard";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { OTP_FIELD } from "#/ui/otp-field";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

type Stage = "off" | "setup" | "on";

let next = 0;

// Two-factor authentication in three states: off with Enable; the setup
// step, the key for an authenticator app (a Clipboard: read-only, with a
// copy button) and the six-digit code it shows
// (an OTP field, checked on Verify or once whole), with Cancel; and on,
// with Disable. Each move puts the focus on what replaced the button. The
// host is the card (`<div fuiTwoFactorCard>`).
@Component({
    selector: "[fuiTwoFactorCard]",
    imports: [
        Badge,
        CLICKABLE,
        TEXT,
        CARD,
        CLIPBOARD,
        FIELD,
        Form,
        OTP_FIELD,
        Spinner,
    ],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h3 fuiCardTitle [id]="id + '-title'">Two-factor authentication</h3>
            <p fuiCardDescription>A code from an authenticator app at every sign-in.</p>
            <div fuiCardAction>
                <span fuiBadge variant="soft" [class]="badge()">{{ stage() === "on" ? "On" : "Off" }}</span>
            </div>
        </div>
        @if (stage() === "setup") {
            <form fuiForm novalidate [attr.aria-labelledby]="id + '-title'" [class]="bare" (submit)="submit($event)">
                <div fuiCardContent [class]="stack">
                    <div [class]="column">
                        <label fuiTextLabel [attr.for]="id + '-key'">Add this key to your authenticator app</label>
                        <div fuiClipboardTemplateSimple [id]="id + '-key'" [value]="setupKey" announcement="Key copied"></div>
                    </div>
                    <div fuiFieldRoot [invalid]="!!error()">
                        <label fuiFieldLabel>Code from the app</label>
                        <div
                            #slots
                            fuiOTPFieldRoot
                            [length]="length"
                            name="code"
                            [value]="code()"
                            [disabled]="pending()"
                            (valueChange)="type($event)"
                            (valueComplete)="verify($event.value)"
                        >
                            @for (slot of slotList; track slot) {
                                <input fuiOTPFieldInput [attr.aria-label]="'Digit ' + (slot + 1) + ' of ' + length" />
                            }
                        </div>
                        @if (error(); as message) {
                            <span *fuiFieldError="true">{{ message }}</span>
                        }
                    </div>
                </div>
                <div fuiCardFooter [class]="actions">
                    <button fuiClickableButton variant="outline" [disabled]="pending()" (click)="cancel()">Cancel</button>
                    <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                        @if (pending()) {
                            <svg fuiSpinner aria-hidden="true"></svg>
                        }
                        {{ pending() ? "Verifying…" : "Verify and enable" }}
                    </button>
                </div>
            </form>
        } @else {
            <div fuiCardFooter [class]="actions2">
                <button
                    #toggle
                    fuiClickableButton
                    [variant]="stage() === 'on' ? 'outline' : undefined"
                    [class]="toggleClass()"
                    (click)="flip()"
                >
                    {{ stage() === "on" ? "Disable" : "Enable" }}
                </button>
            </div>
        }
    `,
})
export class TwoFactorCard {
    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-4";
    protected readonly column = "flex flex-col gap-2";
    protected readonly actions = "flex-wrap justify-end";
    protected readonly primary = "palette-neutral";
    protected readonly actions2 = "justify-end";
    readonly #toasts = injectToastManager<ToastData>();
    private readonly slots = viewChild("slots", { read: ElementRef });
    private readonly toggle = viewChild("toggle", { read: ElementRef });
    protected readonly id = `two-factor-${next++}`;
    protected readonly length = CODE_LENGTH;
    protected readonly slotList = SLOTS;
    protected readonly setupKey = SETUP_KEY;
    protected readonly stage = signal<Stage>("off");
    protected readonly code = signal("");
    protected readonly error = signal<string | undefined>(undefined);
    protected readonly pending = signal(false);
    protected readonly badge = computed(() =>
        this.stage() === "on" ? "palette-green" : "",
    );
    protected readonly toggleClass = computed(() =>
        this.stage() === "on" ? "" : "palette-neutral",
    );

    #inputs(): NodeListOf<HTMLInputElement> | undefined {
        return (
            this.slots()?.nativeElement as HTMLElement | undefined
        )?.querySelectorAll("input");
    }

    #focusToggle() {
        requestAnimationFrame(() =>
            (this.toggle()?.nativeElement as HTMLElement | undefined)?.focus(),
        );
    }

    protected flip() {
        if (this.stage() === "off") {
            this.code.set("");
            this.error.set(undefined);
            this.stage.set("setup");
            requestAnimationFrame(() => this.#inputs()?.[0]?.focus());
            return;
        }
        this.stage.set("off");
        this.#toasts.add({
            title: "Two-factor authentication off",
            description: "Sign-ins ask for your password only.",
            data: { icon: LucideCircleCheck },
        });
    }

    protected cancel() {
        this.stage.set("off");
        this.#focusToggle();
    }

    protected type(value: string) {
        this.code.set(value);
        this.error.set(undefined);
    }

    protected submit(event: Event) {
        event.preventDefault();
        this.verify(this.code());
    }

    protected async verify(value: string) {
        if (this.pending()) return;
        if (value.length < CODE_LENGTH) {
            this.error.set(`Enter all ${CODE_LENGTH} digits of the code.`);
            this.#inputs()?.[value.length]?.focus();
            return;
        }
        this.pending.set(true);
        await enableTwoFactor(value);
        this.pending.set(false);
        this.stage.set("on");
        this.#focusToggle();
        this.#toasts.add({
            title: "Two-factor authentication on",
            description: "Sign-ins now ask for a code from your app.",
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
