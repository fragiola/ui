import type {
    FieldConfig,
    QueryDocument,
    QueryDocumentJson,
} from "@fragiola/query-builder-react";
import { useState } from "react";
import { QueryBuilder } from "#/components/ui/query-builder";

// Template.Simple with a field of every datatype and a rule for every
// editor the package calls for: a tags input (Name "is one of"), two fields
// (Age "is between"), another field as the value (Score, its "Field"
// source), a date, chips in a multiple combobox (Plan "is one of"), a
// switch (Verified) and no value ("is empty"). Below it, the same template
// empty: its empty state with the add actions. The document after every
// commit is printed at the end.

const FIELDS: readonly FieldConfig[] = [
    { name: "name", label: "Name", datatype: "text" },
    { name: "age", label: "Age", datatype: "number" },
    {
        name: "score",
        label: "Score",
        datatype: "number",
        valueSources: ["value", "field"],
    },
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

const EVERY_EDITOR: QueryDocumentJson = {
    version: 1,
    query: {
        type: "group",
        combinator: "and",
        rules: [
            {
                type: "rule",
                field: "name",
                operator: "in",
                value: ["Ana", "Bruno"],
            },
            {
                type: "rule",
                field: "age",
                operator: "between",
                value: [18, 30],
            },
            {
                type: "rule",
                field: "score",
                operator: ">",
                valueSource: "field",
                value: "age",
            },
            {
                type: "rule",
                field: "joined",
                operator: ">=",
                value: "2026-01-01",
            },
            {
                type: "rule",
                field: "plan",
                operator: "in",
                value: ["pro", "team"],
            },
            { type: "rule", field: "verified", operator: "=", value: true },
            { type: "rule", field: "name", operator: "null", value: null },
        ],
    },
};

export default function QueryBuilderTemplateSimple() {
    const [document, setDocument] = useState<QueryDocument | null>(null);
    return (
        <div className="flex w-[56rem] max-w-full flex-col gap-4">
            <QueryBuilder.Template.Simple
                fields={FIELDS}
                defaultQuery={EVERY_EDITOR}
                aria-label="Every editor"
                onQueryChange={setDocument}
            />
            <QueryBuilder.Template.Simple fields={FIELDS} aria-label="Empty" />
            <pre className="overflow-x-auto rounded-lg border border-palette-line p-3 font-mono text-xs">
                {document ? JSON.stringify(document.query, null, 2) : "—"}
            </pre>
        </div>
    );
}
