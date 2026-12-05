import type {
    FieldConfig,
    QueryDocumentJson,
} from "@fragiola/query-builder-react";
import { QueryBuilder } from "#/components/ui/query-builder";

// Query Builder's panel: a filter over a team's members, a nested group
// among its rules. The builder sits in the panel's surface, on its inset;
// the panel scrolls it when a rule is added.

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
            { type: "rule", field: "verified", operator: "=", value: true },
            {
                type: "group",
                combinator: "or",
                rules: [
                    {
                        type: "rule",
                        field: "age",
                        operator: "between",
                        value: [18, 65],
                    },
                    {
                        type: "rule",
                        field: "name",
                        operator: "contains",
                        value: "Ada",
                    },
                ],
            },
        ],
    },
};

export function MembersFilter() {
    return (
        <div className="h-full overflow-auto p-3">
            <QueryBuilder.Template.Simple
                fields={FIELDS}
                defaultQuery={QUERY}
                aria-label="Members filter"
            />
        </div>
    );
}
