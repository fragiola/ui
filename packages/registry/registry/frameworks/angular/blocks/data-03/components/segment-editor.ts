import {
    Component,
    type ElementRef,
    input,
    output,
    viewChild,
} from "@angular/core";
import type {
    QueryBuilderModel,
    QueryDocument,
} from "@fragiola/query-builder-angular";
import { dragAndDrop } from "@fragiola/query-builder-angular/drag-and-drop";
import { Input } from "#/atoms/fields";
import { TEXT } from "#/atoms/text";
import { FIELDS } from "#/blocks/data-03/data";
import { CARD } from "#/ui/card";
import { FIELD } from "#/ui/field";
import { QUERY_BUILDER } from "#/ui/query-builder";

// The features are fixed for the builder's life: declared once.
const FEATURES = [dragAndDrop()];

/** React's useId: a unique id per card title. */
let ids = 0;

// The segment being edited: its name, then its query on the Query Builder —
// nested groups joined by AND or OR, NOT, a rule per condition over the
// customers' fields, every node dragged by its grip (or Space on it, the
// arrows, Enter) to reorder. A rule without a value is marked invalid by
// the model and shown red; the message under the builder says why once
// "Save segment" found one. Every edit emits the document (`queryChange`,
// React's `onQueryChange`), a keystroke in the name `nameChange`. React's
// `ref` (the builder's box) and `nameInput` are this component's
// `focusName()` and `focusInvalidRule()`, which the block calls. A
// component that renders the card (`contents`).
@Component({
    selector: "[fuiSegmentEditor]",
    imports: [Input, TEXT, CARD, FIELD, QUERY_BUILDER],
    host: { class: "contents" },
    template: `
        <div fuiCardRoot role="region" [attr.aria-labelledby]="titleId" [class]="card">
            <div fuiCardHeader [class]="padded">
                <h2 fuiCardTitle [id]="titleId">Segment</h2>
                <p fuiCardDescription>The customers who meet these conditions.</p>
            </div>
            <div fuiCardContent [class]="content">
                <div fuiFieldRoot [invalid]="!!nameError()" [class]="nameField">
                    <label fuiFieldLabel>Name</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input
                                #nameInput
                                fuiInput
                                name="segment-name"
                                autocomplete="off"
                                placeholder="High-value customers"
                                [value]="name()"
                                (valueChange)="nameChange.emit($event)"
                            />
                        </div>
                    </div>
                    @if (nameError()) {
                        <span *fuiFieldError="true">{{ nameError() }}</span>
                    }
                </div>
                <div #builder [class]="builderBox">
                    <div
                        fuiQueryBuilderTemplateSimple
                        [model]="model()"
                        [fields]="fields"
                        [features]="features"
                        aria-label="Conditions"
                        (queryChange)="queryChange.emit($event)"
                    ></div>
                </div>
                @if (rulesError()) {
                    <p role="alert">
                        <span fuiTextError>{{ rulesError() }}</span>
                    </p>
                }
            </div>
        </div>
    `,
})
export class SegmentEditor {
    readonly model = input.required<QueryBuilderModel>();
    readonly name = input.required<string>();
    readonly nameError = input.required<string>();
    readonly rulesError = input.required<string>();
    /** The name as typed (React's onNameChange). */
    readonly nameChange = output<string>();
    /** The document after every edit (React's onQueryChange). */
    readonly queryChange = output<QueryDocument>();

    protected readonly titleId = `data-03-segment-${++ids}`;
    protected readonly fields = FIELDS;
    protected readonly features = FEATURES;
    protected readonly card = "min-w-0";
    protected readonly padded = "px-4 @lg:px-6";
    protected readonly content = "px-4 @lg:px-6 flex flex-col gap-4";
    protected readonly nameField = "@xl:max-w-sm";
    protected readonly builderBox = "min-w-0";

    private readonly nameInput =
        viewChild.required<ElementRef<HTMLInputElement>>("nameInput");
    private readonly builder =
        viewChild.required<ElementRef<HTMLDivElement>>("builder");

    /** Focuses the name. */
    focusName(): void {
        this.nameInput().nativeElement.focus();
    }

    /** Focuses the first rule shown red: its value, else its first control. */
    focusInvalidRule(): void {
        const rule = this.builder().nativeElement.querySelector(
            "[data-query-builder-part=rule][data-invalid]",
        );
        (
            rule?.querySelector<HTMLElement>('input[aria-label="Value"]') ??
            rule?.querySelector<HTMLElement>("button, input")
        )?.focus();
    }
}
