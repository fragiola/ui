"use client";

import {
    createQueryBuilderModel,
    type FieldConfig,
} from "@fragiola/query-builder-react";
import { useState } from "react";
import { QueryBuilder } from "#/components/ui/query-builder";

// Nested groups and NOT: a group is a bordered block whose children step in
// one level, so the nesting reads as indentation. The inner group is
// negated ("Not" pressed): orders that are NOT (refunded OR under 10). The
// model is the app's own, made once with `maxLevels: 3`, so the deepest
// group's "Group" button is disabled; the template takes it as `model` and
// `fields` only names the fields.

const FIELDS: readonly FieldConfig[] = [
    {
        name: "status",
        label: "Status",
        datatype: "select",
        values: [
            { value: "paid", label: "Paid" },
            { value: "refunded", label: "Refunded" },
            { value: "pending", label: "Pending" },
        ],
    },
    { name: "total", label: "Total", datatype: "number" },
    { name: "country", label: "Country", datatype: "text" },
];

export default function QueryBuilderNestedExample() {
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
                            field: "country",
                            operator: "in",
                            value: ["Brazil", "Portugal"],
                        },
                        {
                            type: "group",
                            combinator: "or",
                            not: true,
                            rules: [
                                {
                                    type: "rule",
                                    field: "status",
                                    operator: "=",
                                    value: "refunded",
                                },
                                {
                                    type: "group",
                                    combinator: "and",
                                    rules: [
                                        {
                                            type: "rule",
                                            field: "total",
                                            operator: "<",
                                            value: 10,
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            },
            { fields: FIELDS, maxLevels: 3 },
        ),
    );
    return (
        <div className="palette-surface w-full bg-palette-base text-palette-contrast">
            <QueryBuilder.Template.Simple
                model={model}
                fields={FIELDS}
                aria-label="Orders filter"
            />
        </div>
    );
}
