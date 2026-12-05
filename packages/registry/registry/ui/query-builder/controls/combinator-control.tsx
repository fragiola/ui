"use client";

import {
    type QueryBuilderTypes,
    useGroupCombinator,
} from "@fragiola/query-builder-react";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";
import { SegmentedControl } from "#/ui/segmented-control";
import { type Labels, wordFor } from "../labels";

// A group's combinator as a segmented control: every configured combinator
// side by side, the group's checked — the registry's SegmentedControl (one
// tab stop, the arrows move and check, RTL), wired by the package's
// `useGroupCombinator`. Each combinator shows its name, upper case (AND,
// OR), unless `labels` names it. The group is the enclosing
// `QueryBuilder.Group` unless given `groupId`. Named "Combinator" unless
// given an `aria-label`. `QueryBuilder.Combinator`, the package's button, is
// the compact alternative: a press switches to the next one.
function CombinatorControl<T extends QueryBuilderTypes = QueryBuilderTypes>({
    groupId,
    labels,
    "aria-label": ariaLabel = "Combinator",
    className,
}: {
    /** The group (default: the enclosing `QueryBuilder.Group`). */
    groupId?: string | undefined;
    /** Words for combinators, by name: their names unless given. */
    labels?: Labels | undefined;
    "aria-label"?: string | undefined;
    className?: string | undefined;
}) {
    const { state, props, set } = useGroupCombinator<T>(groupId);
    return (
        <SegmentedControl.Root
            {...props}
            aria-label={ariaLabel}
            value={state.combinator}
            disabled={state.disabled}
            onValueChange={(next) => {
                if (next !== null) set(next as T["combinator"]);
            }}
            className={cn(query.combinatorControl(), className)}
        >
            {state.combinators.map((combinator) => (
                <SegmentedControl.Item key={combinator} value={combinator}>
                    {wordFor(combinator, labels, {})}
                </SegmentedControl.Item>
            ))}
        </SegmentedControl.Root>
    );
}

export { CombinatorControl };
