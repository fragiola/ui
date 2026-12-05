"use client";

import type {
    FieldConfig,
    QueryDocument,
    QueryDocumentJson,
} from "@fragiola/query-builder-react";
import { formatSql } from "@fragiola/query-builder-react/format/sql";
import { useState } from "react";
import { QueryBuilder } from "#/components/ui/query-builder";

// The SQL beside the builder: every change hands the document to
// `onQueryChange`, and the package's `formatSql` writes it as a
// parameterized WHERE clause — the values never enter the SQL text, they
// are the parameters below it (`$1`, `$2` for PostgreSQL). Only the
// configured fields are written as identifiers. The formats (MongoDB,
// JsonLogic, CEL) and the parsers back are on their own subpaths.

const FIELDS: readonly FieldConfig[] = [
    { name: "city", label: "City", datatype: "text" },
    { name: "price", label: "Price", datatype: "number" },
    { name: "listed", label: "Listed", datatype: "date" },
    {
        name: "type",
        label: "Type",
        datatype: "select",
        values: [
            { value: "house", label: "House" },
            { value: "flat", label: "Flat" },
            { value: "studio", label: "Studio" },
        ],
    },
];

const QUERY: QueryDocumentJson = {
    version: 1,
    query: {
        type: "group",
        combinator: "and",
        rules: [
            { type: "rule", field: "city", operator: "=", value: "Lisbon" },
            {
                type: "rule",
                field: "type",
                operator: "in",
                value: ["flat", "studio"],
            },
            { type: "rule", field: "price", operator: "<=", value: 1500 },
        ],
    },
};

const where = (document: QueryDocument | QueryDocumentJson) =>
    formatSql(document as QueryDocument, {
        fields: FIELDS,
        dialect: "postgres",
    });

export default function QueryBuilderSqlExample() {
    const [sql, setSql] = useState(() => where(QUERY));
    return (
        <div className="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
            <QueryBuilder.Template.Simple
                fields={FIELDS}
                defaultQuery={QUERY}
                aria-label="Listings filter"
                onQueryChange={(document) => setSql(where(document))}
            />
            <div className="flex flex-col gap-1">
                <span className="font-mono text-xs text-palette-accent/85">
                    where
                </span>
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-palette-line p-3 font-mono text-xs">
                    {sql.sql || "TRUE"}
                </pre>
                <span className="font-mono text-xs text-palette-accent/85">
                    params
                </span>
                <pre className="overflow-x-auto rounded-lg border border-palette-line p-3 font-mono text-xs">
                    {JSON.stringify(sql.params)}
                </pre>
            </div>
        </div>
    );
}
