"use client";

import {
    type AnyFeature,
    type CombinatorProps,
    type EmptyProps,
    type GroupProps,
    type HandleProps,
    type NotProps,
    QueryBuilder as QueryBuilderPrimitive,
    type QueryBuilderTypes,
    type RootProps,
    type RuleProps,
    type RulesProps,
} from "@fragiola/query-builder-react";
import {
    DropIndicator as DropIndicatorPrimitive,
    type DropIndicatorProps,
} from "@fragiola/query-builder-react/drag-and-drop";
import { GripVerticalIcon } from "lucide-react";
import * as React from "react";
import { clickable } from "#/atoms/clickable";
import { query } from "#/families/query";
import { cn } from "#/lib/cn";

// The query builder's parts, styled. The model, the structure's keyboard
// (one tab stop, the arrows between the handles), the focus after an edit,
// validation, drag and drop and the formats come from
// @fragiola/query-builder-react; appearance comes from the `query` family.
// Each part wraps the primitive of the same name and only adds its member's
// classes — `render`, `ref`, handlers, the generic query types and the rest
// pass through untouched, and `className` stays a string or a function of
// the part's state. The drag and drop entry's DropIndicator is one of them.
//
// Two layout pieces the package leaves to the app are parts here too: a
// group's Header (its handle, combinator, NOT and actions on one line) and
// the Actions at the inline end of a header or a rule. The controls are in
// ../controls and ../values.
//
// The package writes no text, and neither do these parts: a group's and a
// handle's accessible names are the consumer's (`aria-label`), and so are
// the combinator's and NOT's words — unless given children, the combinator
// shows its name and NOT shows "Not", upper case by the family.
//
// The model API (createQueryBuilderModel, dragAndDrop, the formats and
// parsers, the part hooks, the types) is not re-exported: it is imported
// from the package, the single source for it.

type ClassName<State> =
    | string
    | ((state: State) => string | undefined)
    | undefined;

// A primitive's className is a string or a function of its state: the
// member's classes go in front of either, and cn lets the consumer's win.
function withClass<State>(
    base: string,
    className: ClassName<State>,
): string | ((state: State) => string) {
    if (typeof className === "function") {
        return (state: State) => cn(base, className(state));
    }
    return cn(base, className);
}

// The builder: owns the engine of its model and gives its parts their
// subscriptions. Put a Group inside (the root group). With dragAndDrop() in
// its `features`, it marks itself `data-draggable` (the handles' grab
// cursor): the one attribute the layer adds.
function Root<
    T extends QueryBuilderTypes = QueryBuilderTypes,
    const F extends readonly AnyFeature[] = [],
>({ className, ...props }: RootProps<T, F>) {
    const draggable = (props.features ?? []).some(
        (feature) => feature.name === "dragAndDrop",
    );
    return (
        <QueryBuilderPrimitive.Root<T, F>
            data-slot="query-builder"
            data-draggable={draggable ? "" : undefined}
            className={withClass(query.root(), className)}
            {...props}
        />
    );
}

// A group (`role="group"`): a bordered block. Name it (`aria-label`, or
// `aria-labelledby` its header). Without `nodeId`, the enclosing node's
// group, else the root group.
function Group<T extends QueryBuilderTypes = QueryBuilderTypes>({
    className,
    ...props
}: GroupProps<T>) {
    return (
        <QueryBuilderPrimitive.Group<T>
            data-slot="query-builder-group"
            className={withClass(query.group(), className)}
            {...props}
        />
    );
}

// A group's header: its handle, combinator, NOT and Actions, on one line.
function Header({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="query-builder-header"
            className={cn(query.header(), className)}
            {...props}
        />
    );
}

// The actions of a header or a rule (AddRule, AddGroup, Clone, Remove), at
// the inline end.
function Actions({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="query-builder-actions"
            className={cn(query.actions(), className)}
            {...props}
        />
    );
}

// A group's children (`role="list"`), one tree level in: `children` renders
// each one (a stable function: declared outside the component, or a
// `useCallback`). The items get the `item` member, before any className
// given in `item`: one object while `item` is the same, so an edit renders
// no item again (the package's rule for `item`).
function Rules({ className, item, ...props }: RulesProps) {
    const itemProps = React.useMemo(
        () => ({
            ...item,
            className: withClass(query.item(), item?.className),
        }),
        [item],
    );
    return (
        <QueryBuilderPrimitive.Rules
            data-slot="query-builder-rules"
            className={withClass(query.rules(), className)}
            item={itemProps}
            {...props}
        />
    );
}

// A rule: a row of its handle, its controls and its actions. Invalid, it is
// `palette-danger` by inheritance (its controls turn red).
function Rule({ className, ...props }: RuleProps) {
    return (
        <QueryBuilderPrimitive.Rule
            data-slot="query-builder-rule"
            className={withClass(query.rule(), className)}
            {...props}
        />
    );
}

// A node's handle: the structure's tab stop and, with dragAndDrop(), the
// drag handle. A grip icon unless given children; name it (`aria-label`).
function Handle({ className, children, ...props }: HandleProps) {
    return (
        <QueryBuilderPrimitive.Handle
            data-slot="query-builder-handle"
            className={withClass(query.handle(), className)}
            {...props}
        >
            {children ?? <GripVerticalIcon aria-hidden />}
        </QueryBuilderPrimitive.Handle>
    );
}

// The combinator as the package's button: a press switches the group to
// the next one. Clickable's small outline button; its name unless given
// children. CombinatorControl shows them all side by side instead.
function Combinator<T extends QueryBuilderTypes = QueryBuilderTypes>({
    className,
    children,
    ...props
}: CombinatorProps<T>) {
    return (
        <QueryBuilderPrimitive.Combinator<T>
            data-slot="query-builder-combinator"
            className={withClass(
                cn(
                    clickable({ variant: "outline", size: "sm" }),
                    query.combinator(),
                ),
                className,
            )}
            render={
                children === undefined
                    ? (rendered, state) => (
                          <button type="button" {...rendered}>
                              {state.combinator}
                          </button>
                      )
                    : undefined
            }
            {...props}
        >
            {children}
        </QueryBuilderPrimitive.Combinator>
    );
}

// A group's negation, a toggle (`aria-pressed`): Clickable's small outline
// button, `current` while pressed. "Not" unless given children.
function Not({ className, children, ...props }: NotProps) {
    return (
        <QueryBuilderPrimitive.Not
            data-slot="query-builder-not"
            className={withClass(
                cn(clickable({ variant: "outline", size: "sm" }), query.not()),
                className,
            )}
            {...props}
        >
            {children ?? "Not"}
        </QueryBuilderPrimitive.Not>
    );
}

// A group's empty state: rendered only while the group has no children.
// Its message and actions are the consumer's. Put it beside the group's
// Rules, never inside.
function Empty({ className, ...props }: EmptyProps) {
    return (
        <QueryBuilderPrimitive.Empty
            data-slot="query-builder-empty"
            className={withClass(query.empty(), className)}
            {...props}
        />
    );
}

// Where a drag would drop, from the drag and drop entry: put one inside
// each rule and group (after its content). Rendered only while a drag
// targets its node. Needs dragAndDrop() on the Root.
function DropIndicator({ className, ...props }: DropIndicatorProps) {
    return (
        <DropIndicatorPrimitive
            data-slot="query-builder-drop-indicator"
            className={withClass(query.dropIndicator(), className)}
            {...props}
        />
    );
}

export {
    Actions,
    Combinator,
    DropIndicator,
    Empty,
    Group,
    Handle,
    Header,
    Not,
    Root,
    Rule,
    Rules,
};
