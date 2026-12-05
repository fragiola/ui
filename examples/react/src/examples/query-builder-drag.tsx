"use client";

import {
    type Announcement,
    createQueryBuilderModel,
    type FieldConfig,
    type QueryBuilderChild,
    type QueryBuilderModel,
    useRuleField,
} from "@fragiola/query-builder-react";
import { dragAndDrop } from "@fragiola/query-builder-react/drag-and-drop";
import { useState } from "react";
import { QueryBuilder } from "#/components/ui/query-builder";

// Drag to reorder, composed from the parts: dragAndDrop() on the Root makes
// every handle a drag handle (the grab cursor shows only then). Drag a
// rule's grip: a ring line shows where it lands between two rows, or a ring
// box around a group it drops into; the group's list it lands in shows the
// drop outline. From the keyboard, Tab to a handle: Space grabs, Up and Down
// move it, Enter drops and Escape cancels. The engine's announcements are
// data; the words are the app's, in a live region.

const FIELDS: readonly FieldConfig[] = [
    { name: "title", label: "Title", datatype: "text" },
    { name: "priority", label: "Priority", datatype: "number" },
    { name: "done", label: "Done", datatype: "boolean" },
];

// The features are fixed for the engine's life: declared once.
const FEATURES = [dragAndDrop()];

// What a node is called: "rule 2 of 3", "group 1 of 1".
function nameOf(model: QueryBuilderModel, nodeId: string): string {
    const node = model.get("node-by", { id: nodeId });
    const parent = model.get("node-parent-by", { nodeId });
    if (!node || !parent) return "the query";
    return `${node.type} ${parent.rules.indexOf(node) + 1} of ${parent.rules.length}`;
}

// An announcement in the app's words, or nothing to say.
function wordsFor(model: QueryBuilderModel, announcement: Announcement) {
    const name = nameOf(model, announcement.nodeId);
    switch (announcement.kind) {
        case "grab":
            return `Grabbed ${name}. Up and Down move it, Enter drops, Escape cancels.`;
        case "drag-over":
            return announcement.to
                ? `Position ${announcement.to.index + 1} in ${nameOf(model, announcement.to.groupId)}.`
                : "No place to drop here.";
        case "drop":
        case "node.move":
            return `Moved to ${name}.`;
        case "cancel":
            return "Move cancelled.";
        default:
            return undefined;
    }
}

function renderChild(child: QueryBuilderChild) {
    return child.type === "group" ? (
        <GroupBlock nodeId={child.id} />
    ) : (
        <RuleRow nodeId={child.id} />
    );
}

function GroupBlock({ nodeId }: { nodeId?: string }) {
    const label = nodeId ? "Group" : "Tasks filter";
    return (
        <QueryBuilder.Group nodeId={nodeId} aria-label={label}>
            <QueryBuilder.Header>
                <QueryBuilder.Handle aria-label={`Move ${label}`} />
                <QueryBuilder.Combinator />
                <QueryBuilder.Actions>
                    <QueryBuilder.AddRule />
                    <QueryBuilder.AddGroup />
                    {nodeId ? (
                        <QueryBuilder.Remove aria-label="Remove group" />
                    ) : null}
                </QueryBuilder.Actions>
            </QueryBuilder.Header>
            <QueryBuilder.Rules>{renderChild}</QueryBuilder.Rules>
            <QueryBuilder.Empty>Drop a rule here.</QueryBuilder.Empty>
            <QueryBuilder.DropIndicator />
        </QueryBuilder.Group>
    );
}

function RuleRow({ nodeId }: { nodeId: string }) {
    return (
        <QueryBuilder.Rule nodeId={nodeId}>
            <RuleHandle />
            <QueryBuilder.FieldSelect fields={FIELDS} />
            <QueryBuilder.OperatorSelect />
            <QueryBuilder.Value />
            <QueryBuilder.Actions>
                <QueryBuilder.Remove aria-label="Remove rule" />
            </QueryBuilder.Actions>
            <QueryBuilder.DropIndicator />
        </QueryBuilder.Rule>
    );
}

function RuleHandle() {
    const { state } = useRuleField();
    const field = FIELDS.find((each) => each.name === state.field);
    return <QueryBuilder.Handle aria-label={`Move ${field?.label ?? ""}`} />;
}

export default function QueryBuilderDragExample() {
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
                            field: "title",
                            operator: "contains",
                            value: "launch",
                        },
                        {
                            type: "rule",
                            field: "priority",
                            operator: ">=",
                            value: 2,
                        },
                        {
                            type: "group",
                            combinator: "or",
                            rules: [
                                {
                                    type: "rule",
                                    field: "done",
                                    operator: "=",
                                    value: false,
                                },
                            ],
                        },
                    ],
                },
            },
            { fields: FIELDS },
        ),
    );
    const [message, setMessage] = useState("");
    const announce = (announcement: Announcement) => {
        const words = wordsFor(model, announcement);
        if (words) setMessage(words);
    };
    return (
        <div className="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <QueryBuilder.Root
                model={model}
                features={FEATURES}
                onAnnounce={announce}
            >
                <GroupBlock />
            </QueryBuilder.Root>
            <p role="status" className="sr-only">
                {message}
            </p>
        </div>
    );
}
