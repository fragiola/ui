"use client";

import {
    createQueryBuilderModel,
    type FieldConfig,
} from "@fragiola/query-builder-react";
import { useState } from "react";
import { Text } from "#/components/atoms/text";
import { QueryBuilder } from "#/components/ui/query-builder";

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

export default function QueryBuilderValidationExample() {
    const [model] = useState(() =>
        createQueryBuilderModel(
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
        ),
    );
    const [valid, setValid] = useState(() => model.is("query-valid"));
    return (
        <div className="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <QueryBuilder.Template.Simple
                model={model}
                fields={FIELDS}
                aria-label="Accounts filter"
                onQueryChange={() => setValid(model.is("query-valid"))}
            />
            <p role="status" className="text-sm">
                {valid ? (
                    "Every rule is valid."
                ) : (
                    <Text.Error>
                        Some rules need attention: an email needs an @, seats go
                        from 1 to 500.
                    </Text.Error>
                )}
            </p>
        </div>
    );
}
