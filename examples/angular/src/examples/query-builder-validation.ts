import { Component, signal } from "@angular/core";
import {
    createQueryBuilderModel,
    type FieldConfig,
} from "@fragiola/query-builder-angular";
import { TEXT } from "#/components/atoms/text";
import { QUERY_BUILDER } from "#/components/ui/query-builder";

// Validation as data: each field's `validator` decides whether a rule is
// valid, and the package marks an invalid rule `data-invalid` — which turns
// it `palette-danger` by inheritance, so its controls become red strokes
// with red text, never a red block. Here an email must contain "@" and a
// seat count must be between 1 and 500: fix the two rules and the message
// below clears. `model.is("query-valid")` says whether every node passes.

const FIELDS: readonly FieldConfig[] = [
    {
        name: "email",
        label: "Email",
        datatype: "text",
        validator: (rule) =>
            typeof rule.value === "string" && rule.value.includes("@"),
    },
    {
        name: "seats",
        label: "Seats",
        datatype: "number",
        validator: (rule) =>
            typeof rule.value === "number" &&
            rule.value >= 1 &&
            rule.value <= 500,
    },
    { name: "company", label: "Company", datatype: "text" },
];

@Component({
    selector: "example-query-builder-validation",
    imports: [QUERY_BUILDER, TEXT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div
                fuiQueryBuilderTemplateSimple
                [model]="model"
                [fields]="fields"
                aria-label="Accounts filter"
                (queryChange)="valid.set(model.is('query-valid'))"
            ></div>
            <p role="status" class="text-sm">
                @if (valid()) {
                    Every rule is valid.
                } @else {
                    <span fuiTextError>Some rules need attention: an email needs an &#64;, seats go from 1 to 500.</span>
                }
            </p>
        </div>
    `,
})
export default class QueryBuilderValidationExample {
    protected readonly fields = FIELDS;
    protected readonly model = createQueryBuilderModel(
        {
            version: 1,
            query: {
                type: "group",
                combinator: "and",
                rules: [
                    {
                        type: "rule",
                        field: "email",
                        operator: "endsWith",
                        value: "example.com",
                    },
                    {
                        type: "rule",
                        field: "seats",
                        operator: ">",
                        value: 900,
                    },
                    {
                        type: "rule",
                        field: "company",
                        operator: "contains",
                        value: "Acme",
                    },
                ],
            },
        },
        { fields: FIELDS },
    );
    protected readonly valid = signal(this.model.is("query-valid"));
}
