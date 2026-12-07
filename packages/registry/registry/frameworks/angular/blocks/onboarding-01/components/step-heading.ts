import { Component, input } from "@angular/core";
import { TEXT } from "#/atoms/text";

// A step's heading and its sentence. The wizard moves the focus to it when
// the step changes (`data-step-heading`), so a screen reader reads where it
// is. The host is the column (`<div fuiStepHeading [index]="0" [id]="…"
// [title]="…" [description]="…">`): bind the inputs, so the host takes no
// `id` or `title` attribute of its own.
@Component({
    selector: "[fuiStepHeading]",
    imports: [TEXT],
    host: { class: "flex flex-col gap-1" },
    template: `
        <h2 fuiTextHeading [id]="id()" [attr.data-step-heading]="index()" tabindex="-1" [class]="heading">{{ title() }}</h2>
        <p [class]="lead">{{ description() }}</p>
    `,
})
export class StepHeading {
    protected readonly heading = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
    readonly index = input.required<number>();
    readonly id = input.required<string>();
    readonly title = input.required<string>();
    readonly description = input.required<string>();
}
