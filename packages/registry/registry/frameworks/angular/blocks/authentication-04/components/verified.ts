import {
    afterNextRender,
    Component,
    type ElementRef,
    input,
    output,
    viewChild,
} from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { FeaturedIcon } from "#/ui/featured-icon";

// What a verified code ends in. Its heading takes the focus when it
// appears, so the keyboard lands on the news. `continue` (React's
// `onContinue`) is where the app moves on (its next route); here it starts
// the block over.
@Component({
    selector: "[fuiVerified]",
    imports: [CLICKABLE, FeaturedIcon, LucideCircleCheck, TEXT],
    host: { class: "flex flex-col items-center gap-4 px-6 text-center" },
    template: `
        <span fuiFeaturedIcon [class]="mark"><svg lucideCircleCheck></svg></span>
        <h1 #heading fuiTextHeading tabindex="-1" [class]="title">Email verified</h1>
        <p [class]="lead"><span [class]="address">{{ email() }}</span> is confirmed. You can use it to sign in.</p>
        <button fuiClickableButton [class]="primary" (click)="continue.emit()">Continue</button>
    `,
})
export class Verified {
    readonly email = input.required<string>();
    readonly continue = output();
    private readonly heading =
        viewChild.required<ElementRef<HTMLElement>>("heading");
    protected readonly mark = "palette-green size-12";
    protected readonly title = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly address = "font-medium text-palette-contrast";
    protected readonly primary = "palette-neutral";

    constructor() {
        afterNextRender(() => this.heading().nativeElement.focus());
    }
}
