import { Component, computed, input } from "@angular/core";
import { LucideCommand } from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import { CoverPanel } from "#/blocks/authentication-02/components/cover-panel";
import { SignInForm } from "#/blocks/authentication-02/components/sign-in-form";
import { cn } from "#/lib/cn";
import { FeaturedIcon } from "#/ui/featured-icon";
import { Link } from "#/ui/link";
import { TOAST } from "#/ui/toast";

// Authentication 02 — a split sign-in: the form on the floor beside a
// cover panel tinted with palette-blue. From `md` the two share the width;
// below it the cover is hidden and the form takes the one column. Mount it
// in the app's sign-in route; it fills the height it is given.
//
//   <div fuiAuthentication02></div>
//
// The one input is `class`, the palette channel of the floor
// (`palette-surface-blue`); the cover's palette is its own class.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

let next = 0;

@Component({
    selector: "[fuiAuthentication02]",
    imports: [
        CoverPanel,
        FeaturedIcon,
        Link,
        LucideCommand,
        SignInForm,
        TEXT,
        TOAST,
    ],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider>
            <div [class]="main">
                <p [class]="brand">
                    <span fuiFeaturedIcon [class]="mark"><svg lucideCommand [class]="icon"></svg></span>Acme
                </p>
                <div [class]="center">
                    <div [class]="column">
                        <div [class]="heading">
                            <h1 fuiTextHeading [id]="titleId">Welcome back</h1>
                            <p [class]="lead">Sign in with your work email.</p>
                        </div>
                        <div fuiSignInForm [labelledBy]="titleId"></div>
                        <p [class]="footer">New to Acme? <a fuiLink href="#sign-up">Create an account</a></p>
                    </div>
                </div>
            </div>
            <aside fuiCoverPanel></aside>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Authentication02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly titleId = `authentication-02-title-${next++}`;
    protected readonly main = "flex flex-col gap-10 p-6 md:p-10";
    protected readonly brand = "flex items-center gap-2 font-semibold";
    protected readonly mark = "size-8";
    protected readonly icon = "size-icon";
    protected readonly center = "flex flex-1 items-center justify-center";
    protected readonly column = "flex w-full max-w-sm flex-col gap-6";
    protected readonly heading = "flex flex-col gap-1.5";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly footer = "text-center text-sm text-palette-accent/85";
    protected readonly classes = computed(() =>
        cn(
            "palette-surface grid min-h-full w-full bg-palette-base text-palette-contrast md:grid-cols-2",
            this.userClass(),
        ),
    );
}
