import { Component, computed, input } from "@angular/core";
import { SignInForm } from "#/blocks/authentication-01/components/sign-in-form";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";
import { Link } from "#/ui/link";
import { TOAST } from "#/ui/toast";

// Authentication 01 — a sign-in card: email, password, remember me, the
// forgot link and the other ways in, centred on the floor. Mount it in the
// app's sign-in route; it fills the height it is given and scrolls with
// the page when that is less than the card.
//
//   <div fuiAuthentication01></div>
//
// The one input is `class`, the palette channel: a surface-tier palette
// (`palette-surface-blue`) replaces the floor and everything follows.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

let next = 0;

@Component({
    selector: "[fuiAuthentication01]",
    imports: [CARD, Link, SignInForm, TOAST],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider>
            <div fuiCardRoot [class]="card">
                <div fuiCardHeader>
                    <h1 fuiCardTitle [id]="titleId">Sign in to your account</h1>
                    <p fuiCardDescription>Enter your email and password to continue.</p>
                </div>
                <div fuiCardContent>
                    <div fuiSignInForm [labelledBy]="titleId"></div>
                </div>
                <div fuiCardFooter [class]="footer">
                    <p [class]="secondary">No account yet? <a fuiLink href="#sign-up">Create one</a></p>
                </div>
            </div>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Authentication01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly titleId = `authentication-01-title-${next++}`;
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
