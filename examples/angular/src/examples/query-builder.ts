import { Component } from "@angular/core";
import type {
    FieldConfig,
    QueryDocumentJson,
} from "@fragiola/query-builder-angular";
import { QUERY_BUILDER } from "#/components/ui/query-builder";

// A query builder in one element: fuiQueryBuilderTemplateSimple renders the
// root group — its combinator, NOT and the actions — and every rule as a
// row of the registry's controls: the field, the operator, and the value the
// field's type calls for (a text field, a number, a date, a select, a
// switch; two fields for "is between", chips for "is one of"). "Group" nests
// a group, Duplicate and Remove act on a row. The field's `label` is the
// app's own key beside its config: the package writes no text. From the
// keyboard, the handles are one tab stop: the arrows move between the rows,
// Tab goes on to the controls.

const FIELDS: readonly FieldConfig[] = [
    { name: "name", label: "Name", datatype: "text" },
    { name: "age", label: "Age", datatype: "number" },
    { name: "joined", label: "Joined", datatype: "date" },
    {
        name: "plan",
        label: "Plan",
        datatype: "select",
        values: [
            { value: "free", label: "Free" },
            { value: "pro", label: "Pro" },
            { value: "team", label: "Team" },
        ],
    },
    { name: "verified", label: "Verified", datatype: "boolean" },
];

const QUERY: QueryDocumentJson = {
    version: 1,
    query: {
        type: "group",
        combinator: "and",
        rules: [
            { type: "rule", field: "plan", operator: "=", value: "pro" },
            {
                type: "rule",
                field: "age",
                operator: "between",
                value: [18, 65],
            },
            { type: "rule", field: "verified", operator: "=", value: true },
        ],
    },
};

@Component({
    selector: "example-query-builder",
    imports: [QUERY_BUILDER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface w-full bg-palette-base text-palette-contrast">
            <div fuiQueryBuilderTemplateSimple [fields]="fields" [defaultQuery]="query" aria-label="Members filter"></div>
        </div>
    `,
})
export default class QueryBuilderExample {
    protected readonly fields = FIELDS;
    protected readonly query = QUERY;
}
