"use client";

import {
    useGroup,
    useQueryBuilder,
    useRule,
} from "@fragiola/query-builder-react";
import { CopyIcon, PlusIcon, XIcon } from "lucide-react";
import type * as React from "react";
import { Clickable } from "#/atoms/clickable";

// The structure's actions, on the registry's Clickable: each one runs one
// command of the package's model, so it is undoable, vetoable and
// announced like any other. Disabled with their node (a disabled node
// refuses edits).
//
//   AddRule   `rule.add` into a group: a ghost button, "Rule" with a plus
//   AddGroup  `group.add` into a group (disabled where `maxLevels` refuses
//             one): a ghost button, "Group" with a plus
//   Clone     `node.clone` of a rule or a group, after it: an icon button
//   Remove    `node.remove` of a rule or a group: an icon button
//
// AddRule and AddGroup act on the enclosing `QueryBuilder.Group` (or the
// root group) unless given `groupId`; Clone and Remove on the enclosing
// `QueryBuilder.Rule` or `Group` unless given `nodeId` — never the root
// group, which is the query. The words are English defaults: AddRule and
// AddGroup show "Rule" and "Group" and are named "Add rule" and "Add
// group" unless given children (which name them) or an `aria-label`;
// Clone and Remove are named "Duplicate" and "Remove".

// "Add <noun>": built, so the class guard does not read "Add group" as a
// class list ("group" is a Tailwind class).
const addName = (noun: string) => `Add ${noun}`;

type ActionProps = Omit<
    React.ComponentProps<typeof Clickable.Button>,
    "onClick" | "variant" | "size" | "shape"
>;

function AddRule({
    groupId,
    children,
    "aria-label": ariaLabel = children === undefined
        ? addName("rule")
        : undefined,
    ...props
}: ActionProps & { groupId?: string | undefined }) {
    const { model } = useQueryBuilder();
    const { state } = useGroup(groupId);
    return (
        <Clickable.Button
            variant="ghost"
            size="sm"
            aria-label={ariaLabel}
            disabled={state.disabled}
            {...props}
            onClick={() => model.run("rule.add", { groupId: state.nodeId })}
        >
            {children ?? (
                <>
                    <PlusIcon aria-hidden />
                    Rule
                </>
            )}
        </Clickable.Button>
    );
}

function AddGroup({
    groupId,
    children,
    "aria-label": ariaLabel = children === undefined
        ? addName("group")
        : undefined,
    ...props
}: ActionProps & { groupId?: string | undefined }) {
    const { model } = useQueryBuilder();
    const { state } = useGroup(groupId);
    // a group's depth never changes while it stands: `maxLevels` decides once
    const refused = !model.can("group.add", { groupId: state.nodeId });
    return (
        <Clickable.Button
            variant="ghost"
            size="sm"
            aria-label={ariaLabel}
            disabled={state.disabled || refused}
            {...props}
            onClick={() => model.run("group.add", { groupId: state.nodeId })}
        >
            {children ?? (
                <>
                    <PlusIcon aria-hidden />
                    Group
                </>
            )}
        </Clickable.Button>
    );
}

function Clone({
    nodeId,
    children,
    "aria-label": ariaLabel = "Duplicate",
    ...props
}: ActionProps & { nodeId?: string | undefined }) {
    const { model } = useQueryBuilder();
    const { state } = useRule(nodeId);
    return (
        <Clickable.Button
            variant="icon"
            shape="square"
            size="sm"
            aria-label={ariaLabel}
            disabled={state.disabled}
            {...props}
            onClick={() => model.run("node.clone", { nodeId: state.nodeId })}
        >
            {children ?? <CopyIcon aria-hidden />}
        </Clickable.Button>
    );
}

function Remove({
    nodeId,
    children,
    "aria-label": ariaLabel = "Remove",
    ...props
}: ActionProps & { nodeId?: string | undefined }) {
    const { model } = useQueryBuilder();
    const { state } = useRule(nodeId);
    return (
        <Clickable.Button
            variant="icon"
            shape="square"
            size="sm"
            aria-label={ariaLabel}
            disabled={state.disabled}
            {...props}
            onClick={() => model.run("node.remove", { nodeId: state.nodeId })}
        >
            {children ?? <XIcon aria-hidden />}
        </Clickable.Button>
    );
}

export { AddGroup, AddRule, Clone, Remove };
