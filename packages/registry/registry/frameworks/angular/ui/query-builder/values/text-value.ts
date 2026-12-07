import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input } from "@angular/core";
import type {
    JsonValue,
    RuleValueState,
} from "@fragiola/query-builder-angular";
import { Input } from "#/atoms/fields";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { FIELD } from "#/ui/field";

// A typed value — text, a number or a date — in Angular (React's:
// ui/query-builder/values/text-value.tsx): the registry's Input inside a
// Field frame (rule 3: the frame is the box, `data-invalid` turns it
// danger). One value, or two bounds (between) with "and" between them. A
// number is kept a number (an empty field is `null`, which the package
// calls invalid), a date an ISO day (`2026-12-05`), as `<input type="date">`
// gives it. A component whose element is `contents`, as every value piece:
// QueryBuilderValue renders the one its rule calls for.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** What every value piece takes (React's TextValueProps): QueryBuilderValue's control, its name and class. */
type TextValueProps = {
    state: RuleValueState;
    /** The control's attributes: its part, its node, `disabled`, `aria-invalid`. */
    control: Readonly<Record<string, string | number | undefined>>;
    set: (value: JsonValue) => void;
    /** "Value" unless given; the bounds are "<name> from" and "<name> to". */
    name: string;
    className: ClassValue;
};

const INPUT_TYPE = { text: "text", number: "number", date: "date" } as const;

/** What an input's text is as the field's value. */
function parsedValue(
    editor: RuleValueState["editor"],
    text: string,
): JsonValue {
    if (editor !== "number") return text;
    if (text.trim() === "") return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : text;
}

const textOf = (value: JsonValue | undefined) =>
    value === null || value === undefined ? "" : String(value);

@Component({
    selector: "[fuiQueryBuilderTextValue]",
    imports: [FIELD, Input, NgTemplateOutlet],
    host: { class: "contents" },
    template: `
        @if (state().arity !== 2) {
            <ng-container [ngTemplateOutlet]="bound" [ngTemplateOutletContext]="{ $implicit: -1, value: state().value, name: name(), box: single() }" />
        } @else {
            <div [class]="between()">
                <ng-container [ngTemplateOutlet]="bound" [ngTemplateOutletContext]="{ $implicit: 0, value: bounds()[0], name: name() + ' from', box: value }" />
                <span [class]="betweenText">and</span>
                <ng-container [ngTemplateOutlet]="bound" [ngTemplateOutletContext]="{ $implicit: 1, value: bounds()[1], name: name() + ' to', box: value }" />
            </div>
        }
        <ng-template #bound let-at let-value="value" let-label="name" let-box="box">
            <div fuiFieldRoot [invalid]="state().invalid" [disabled]="state().disabled" [class]="box">
                <div fuiFieldRow>
                    <input
                        fuiInput
                        [attr.data-query-builder-part]="attribute('data-query-builder-part')"
                        [attr.data-node-id]="attribute('data-node-id')"
                        [attr.data-disabled]="attribute('data-disabled')"
                        [attr.aria-invalid]="attribute('aria-invalid')"
                        [type]="type()"
                        [attr.aria-label]="label"
                        [value]="text(value)"
                        (valueChange)="edit(at, $event)"
                    />
                </div>
            </div>
        </ng-template>
    `,
})
export class QueryBuilderTextValue {
    readonly state = input.required<TextValueProps["state"]>();
    readonly control = input.required<TextValueProps["control"]>();
    readonly set = input.required<TextValueProps["set"]>();
    readonly name = input.required<TextValueProps["name"]>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly value = query.value();
    protected readonly betweenText = query.betweenText();
    protected readonly single = computed(() =>
        cn(query.value(), this.userClass()),
    );
    protected readonly between = computed(() =>
        cn(query.between(), this.userClass()),
    );
    protected readonly bounds = computed(() => {
        const { value } = this.state();
        return Array.isArray(value) ? value : [];
    });
    protected readonly type = computed(
        () =>
            INPUT_TYPE[this.state().editor as keyof typeof INPUT_TYPE] ??
            "text",
    );

    protected attribute(name: string) {
        return this.control()[name] ?? null;
    }

    protected text(value: JsonValue | undefined) {
        return textOf(value);
    }

    /** The value with the input at `at` changed to `text` (-1: the one value). */
    protected edit(at: number, text: string) {
        const next = parsedValue(this.state().editor, text);
        const [from, to] = this.bounds();
        if (at < 0) this.set()(next);
        else if (at === 0) this.set()([next, to ?? null]);
        else this.set()([from ?? null, next]);
    }
}

export type { TextValueProps };
