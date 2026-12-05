import {
    createQueryBuilderModel,
    type FieldConfig,
    type QueryBuilderChild,
} from "@fragiola/query-builder-react";
import { useState } from "react";
import { QueryBuilder } from "#/components/ui/query-builder";

// Every part and state, composed by hand: the package's Combinator button
// (a press cycles AND / OR) beside the CombinatorControl, a group with NOT
// pressed, a disabled group (its controls dimmed, refusing edits; the
// nodes inside do not dim twice), a muted rule (left out of the formats,
// dimmed once), an invalid rule (danger by inheritance) and an empty group
// with its empty state. No dragAndDrop(): the handles show no grab cursor.

const FIELDS: readonly FieldConfig[] = [
    { name: "city", label: "City", datatype: "text" },
    {
        name: "rooms",
        label: "Rooms",
        datatype: "number",
        validator: (rule) => typeof rule.value === "number" && rule.value > 0,
    },
];

function renderChild(child: QueryBuilderChild) {
    return child.type === "group" ? (
        <GroupBlock nodeId={child.id} />
    ) : (
        <RuleRow nodeId={child.id} />
    );
}

function GroupBlock({ nodeId }: { nodeId?: string }) {
    return (
        <QueryBuilder.Group nodeId={nodeId} aria-label="Group">
            <QueryBuilder.Header>
                <QueryBuilder.Handle aria-label="Group" />
                <QueryBuilder.Combinator />
                <QueryBuilder.CombinatorControl />
                <QueryBuilder.Not />
                <QueryBuilder.Actions>
                    <QueryBuilder.AddRule />
                    <QueryBuilder.AddGroup />
                    {nodeId ? (
                        <>
                            <QueryBuilder.Clone aria-label="Duplicate group" />
                            <QueryBuilder.Remove aria-label="Remove group" />
                        </>
                    ) : null}
                </QueryBuilder.Actions>
            </QueryBuilder.Header>
            <QueryBuilder.Rules>{renderChild}</QueryBuilder.Rules>
            <QueryBuilder.Empty>
                No rules yet.
                <QueryBuilder.AddRule />
            </QueryBuilder.Empty>
        </QueryBuilder.Group>
    );
}

function RuleRow({ nodeId }: { nodeId: string }) {
    return (
        <QueryBuilder.Rule nodeId={nodeId}>
            <QueryBuilder.Handle aria-label="Rule" />
            <QueryBuilder.FieldSelect fields={FIELDS} />
            <QueryBuilder.OperatorSelect />
            <QueryBuilder.Value />
            <QueryBuilder.Actions>
                <QueryBuilder.Clone aria-label="Duplicate rule" />
                <QueryBuilder.Remove aria-label="Remove rule" />
            </QueryBuilder.Actions>
        </QueryBuilder.Rule>
    );
}

export default function QueryBuilderParts() {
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
                            field: "city",
                            operator: "=",
                            value: "Porto",
                        },
                        {
                            type: "rule",
                            field: "rooms",
                            operator: ">",
                            value: 2,
                            muted: true,
                        },
                        {
                            type: "rule",
                            field: "rooms",
                            operator: "<",
                            value: -2,
                        },
                        {
                            type: "group",
                            combinator: "or",
                            not: true,
                            disabled: true,
                            rules: [
                                {
                                    type: "rule",
                                    field: "city",
                                    operator: "startsWith",
                                    value: "Li",
                                },
                                {
                                    type: "group",
                                    combinator: "and",
                                    rules: [
                                        {
                                            type: "rule",
                                            field: "city",
                                            operator: "in",
                                            value: ["Lisbon", "Faro"],
                                        },
                                    ],
                                },
                            ],
                        },
                        { type: "group", combinator: "and", rules: [] },
                    ],
                },
            },
            { fields: FIELDS },
        ),
    );
    return (
        <div className="w-[56rem] max-w-full">
            <QueryBuilder.Root model={model}>
                <GroupBlock />
            </QueryBuilder.Root>
        </div>
    );
}
