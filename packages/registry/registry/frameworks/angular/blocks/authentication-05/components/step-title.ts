import {
    afterRenderEffect,
    booleanAttribute,
    Component,
    type ElementRef,
    input,
    viewChild,
} from "@angular/core";
import { CARD } from "#/ui/card";

// A step's heading, the page's h1. When the block moves to a step, its
// heading takes the focus (`focus`), so a keyboard or screen reader user
// lands on what changed instead of on a button that is gone. A component
// that renders the heading (`contents`) around the consumer's text.
@Component({
    selector: "[fuiStepTitle]",
    imports: [CARD],
    host: { class: "contents" },
    template: `<h1 #heading fuiCardTitle [id]="id()" tabindex="-1" [class]="title"><ng-content /></h1>`,
})
export class StepTitle {
    readonly id = input.required<string>();
    readonly focus = input(false, { transform: booleanAttribute });
    private readonly heading =
        viewChild.required<ElementRef<HTMLElement>>("heading");
    protected readonly title = "outline-none";

    constructor() {
        afterRenderEffect(() => {
            if (this.focus()) this.heading().nativeElement.focus();
        });
    }
}
