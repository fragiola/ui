import { Component, computed, input, signal } from "@angular/core";
import { CheckInbox } from "#/blocks/authentication-03/components/check-inbox";
import { SignUpForm } from "#/blocks/authentication-03/components/sign-up-form";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";
import { Link } from "#/ui/link";
import { TOAST } from "#/ui/toast";

// Authentication 03 — a sign-up card: name, email, a password with a live
// checklist of its rules, the terms and the other ways in. A valid submit
// turns the card into a check-your-inbox view, with a way back. Mount it in
// the app's sign-up route; it fills the height it is given and scrolls with
// the page when that is less than the card.
//
//   <div fuiAuthentication03></div>
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

let next = 0;

@Component({
    selector: "[fuiAuthentication03]",
    imports: [CARD, CheckInbox, Link, SignUpForm, TOAST],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider>
            <div fuiCardRoot [class]="card">
                @if (created(); as email) {
                    <div fuiCheckInbox [email]="email" (back)="created.set(null)"></div>
                } @else {
                    <div fuiCardHeader>
                        <h1 fuiCardTitle [id]="titleId">Create your account</h1>
                        <p fuiCardDescription>Start with your name and work email.</p>
                    </div>
                    <div fuiCardContent>
                        <div fuiSignUpForm [labelledBy]="titleId" (created)="created.set($event)"></div>
                    </div>
                    <div fuiCardFooter [class]="footer">
                        <p [class]="secondary">Already have an account? <a fuiLink href="#sign-in">Sign in</a></p>
                    </div>
                }
            </div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Authentication03 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly titleId = `authentication-03-title-${next++}`;
    protected readonly created = signal<string | null>(null);
    protected readonly card = "w-full max-w-sm";
    protected readonly footer = "justify-center text-sm";
    protected readonly secondary = "text-palette-accent/85";
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
            this.userClass(),
        ),
    );
}
