import { Component, output } from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { StepTitle } from "#/blocks/authentication-05/components/step-title";
import { CARD } from "#/ui/card";
import { FeaturedIcon } from "#/ui/featured-icon";

let next = 0;

// Step three: the password is set. `signIn` (React's `onSignIn`) is where
// the app goes next (its sign-in route); here it starts the block over.
@Component({
    selector: "[fuiDoneStep]",
    imports: [CARD, CLICKABLE, FeaturedIcon, LucideCircleCheck, StepTitle],
    host: { class: "contents" },
    template: `
        <div fuiCardHeader [class]="header">
            <span fuiFeaturedIcon [class]="mark"><svg lucideCircleCheck></svg></span>
            <div fuiStepTitle [id]="titleId" focus>Password reset</div>
            <p fuiCardDescription>Your password is changed. Sign in with the new one.</p>
            <button fuiClickableButton [class]="primary" (click)="signIn.emit()">Back to sign in</button>
        </div>
    `,
})
export class DoneStep {
    readonly signIn = output();
    protected readonly titleId = `authentication-05-done-${next++}`;
    protected readonly header = "justify-items-center gap-4 text-center";
    protected readonly mark = "palette-green size-12";
    protected readonly primary = "palette-neutral mt-2";
}
