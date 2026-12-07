import {
    afterNextRender,
    Component,
    type ElementRef,
    input,
    output,
    viewChild,
} from "@angular/core";
import { LucideMailCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { FeaturedIcon } from "#/ui/featured-icon";

// What a valid sign-up ends in: the address the link went to and a way
// back (`back`, React's `onBack`). Its heading takes the focus when it
// appears, so a keyboard or screen reader user lands on the news instead
// of on a button that is gone.
@Component({
    selector: "[fuiCheckInbox]",
    imports: [CLICKABLE, FeaturedIcon, LucideMailCheck, TEXT],
    host: { class: "flex flex-col items-center gap-4 px-6 text-center" },
    template: `
        <span fuiFeaturedIcon [class]="mark"><svg lucideMailCheck></svg></span>
        <h1 #heading fuiTextHeading tabindex="-1" [class]="title">Check your inbox</h1>
        <p [class]="lead">We sent a link to <span [class]="address">{{ email() }}</span>. Open it to finish creating your account.</p>
        <button fuiClickableButton variant="outline" (click)="back.emit()">Use another email</button>
    `,
})
export class CheckInbox {
    readonly email = input.required<string>();
    readonly back = output();
    private readonly heading =
        viewChild.required<ElementRef<HTMLElement>>("heading");
    protected readonly mark = "palette-green size-12";
    protected readonly title = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly address = "font-medium text-palette-contrast";

    constructor() {
        afterNextRender(() => this.heading().nativeElement.focus());
    }
}
