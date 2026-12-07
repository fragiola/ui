import { Component, computed, input, signal } from "@angular/core";
import { LucideCircleCheck, LucideMail } from "@lucide/angular";
import { ChangeEmailDialog } from "#/blocks/authentication-04/components/change-email-dialog";
import { ResendButton } from "#/blocks/authentication-04/components/resend-button";
import { Verified } from "#/blocks/authentication-04/components/verified";
import { VerifyForm } from "#/blocks/authentication-04/components/verify-form";
import { DEFAULT_EMAIL, sendCode } from "#/blocks/authentication-04/data";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";
import { FeaturedIcon } from "#/ui/featured-icon";
import { injectToastManager, TOAST, type ToastData } from "#/ui/toast";

// Authentication 04 — verify an email: the six-digit code that was sent,
// a resend button behind its countdown, and a dialog to change the address
// (a new address sends a new code, clears the slots and restarts the
// countdown). A whole code ends in a verified view. Mount it after sign-up.
//
//   <div fuiAuthentication04></div>
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

let next = 0;

/** The card, inside the toast Provider (it adds the toasts). */
@Component({
    selector: "[fuiAuthentication04Verify]",
    imports: [
        CARD,
        ChangeEmailDialog,
        FeaturedIcon,
        LucideMail,
        ResendButton,
        Verified,
        VerifyForm,
    ],
    host: { class: "contents" },
    template: `
        <div fuiCardRoot [class]="card">
            @if (verified()) {
                <div fuiVerified [email]="email()" (continue)="restart()"></div>
            } @else {
                <div fuiCardHeader [class]="header">
                    <span fuiFeaturedIcon [class]="mark"><svg lucideMail></svg></span>
                    <h1 fuiCardTitle [id]="titleId">Check your email</h1>
                    <p fuiCardDescription>Enter the code we sent to <span [class]="address">{{ email() }}</span>.</p>
                </div>
                <div fuiCardContent>
                    @for (key of [round()]; track key) {
                        <div fuiVerifyForm [labelledBy]="titleId" (verified)="verified.set(true)"></div>
                    }
                </div>
                <div fuiCardFooter [class]="footer">
                    @for (key of [round()]; track key) {
                        <div fuiResendButton (resend)="send(email(), 'Code sent')"></div>
                    }
                    <div fuiChangeEmailDialog [email]="email()" (change)="changeEmail($event)"></div>
                </div>
            }
        </div>
    `,
})
class Verify {
    private readonly toasts = injectToastManager<ToastData>();
    protected readonly titleId = `authentication-04-title-${next++}`;
    protected readonly email = signal(DEFAULT_EMAIL);
    protected readonly verified = signal(false);
    // A new round (another address, or another code): the slots clear and
    // the countdown starts over.
    protected readonly round = signal(0);
    protected readonly card = "w-full max-w-sm";
    protected readonly header = "justify-items-center text-center";
    protected readonly mark = "mb-2 size-12";
    protected readonly address = "font-medium text-palette-contrast";
    protected readonly footer = "flex-wrap justify-center";

    protected async send(to: string, title: string): Promise<void> {
        await sendCode(to);
        this.toasts.add({
            title,
            description: `Check ${to} for a new code.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    protected restart(): void {
        this.verified.set(false);
        this.round.update((n) => n + 1);
    }

    protected changeEmail(next: string): void {
        this.email.set(next);
        this.round.update((n) => n + 1);
        this.send(next, "Email changed");
    }
}

@Component({
    selector: "[fuiAuthentication04]",
    imports: [TOAST, Verify],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider>
            <div fuiAuthentication04Verify></div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Authentication04 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
            this.userClass(),
        ),
    );
}
