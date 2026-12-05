"use client";

import {
    type AnyFeature,
    createQueryBuilderModel,
    type FieldConfig,
    type QueryBuilderChild,
    type QueryBuilderModel,
    type QueryBuilderTypes,
    type QueryDocument,
    type QueryDocumentJson,
    type RootProps,
    useRuleField,
} from "@fragiola/query-builder-react";
import * as React from "react";
import { AddGroup, AddRule, Clone, Remove } from "../controls/actions";
import { CombinatorControl } from "../controls/combinator-control";
import {
    FieldSelect,
    OperatorSelect,
    ValueSourceSelect,
} from "../controls/selects";
import { type FieldLabels, fieldLabel } from "../labels";
import {
    Actions,
    DropIndicator,
    Empty,
    Group,
    Handle,
    Header,
    Not,
    Root,
    Rule,
    Rules,
} from "../parts";
import { Value } from "../values/value";

// QueryBuilder.Template.Simple — a whole query builder in one line, from
// its fields:
//
//   const FIELDS = [
//       { name: "name", label: "Name", datatype: "text" },
//       { name: "age", label: "Age", datatype: "number" },
//   ];
//   <QueryBuilder.Template.Simple
//       fields={FIELDS}
//       aria-label="Members filter"
//       onQueryChange={(document) => save(document)}
//   />
//
// The root group and every group inside it, recursively: a header (the
// handle, the combinator as a segmented control, NOT, and the actions —
// Rule, Group, then Duplicate and Remove on a nested group), the children,
// and the empty state with its actions. Each rule is a row: its handle, the
// field, operator, value-source (when the field allows two) and value
// controls, then Duplicate and Remove. With dragAndDrop() in `features`, a
// drop indicator in every node — read from the features, never from an
// appearance prop. It is assembled from the `QueryBuilder.*` parts and
// nothing else: a builder that outgrows it (other words, a toolbar, a rule
// laid out differently) copies this file and edits the parts. Other
// templates are examples to copy, never registry code.
//
// The model: made once from `fields` and `defaultQuery` (an empty AND group
// unless given) when no `model` is given — a model of the app's own
// (`createQueryBuilderModel` with operators, a validator, `maxLevels`) is
// forwarded to the Root, and `fields` then only names the fields. Every
// commit calls `onQueryChange` with the document (`{ version: 1, query }`),
// for storage or a server.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density, indentation.
// 3. One className, going to the main piece (Root): the palette channel.
//
// Forbidden: renderRule / ruleProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 4: fields, defaultQuery, onQueryChange and
// className. Root's own props — model, features, onAnnounce, aria-label,
// id, … — are behaviour, forwarded via ...props, not template
// configuration. If an eighth is needed, stop and record it.
//
// Names: the root group is named by `aria-label` ("Query" unless given),
// a nested group "Group" (its Duplicate and Remove are read inside it); a
// rule's handle by its field ("Rule: Age"), its actions "Duplicate rule"
// and "Remove rule". The words are the parts' English defaults.

const EMPTY_QUERY: QueryDocumentJson = {
    version: 1,
    query: { type: "group", combinator: "and", rules: [] },
};

type SimpleProps<
    T extends QueryBuilderTypes = QueryBuilderTypes,
    F extends readonly AnyFeature[] = [],
> = Omit<RootProps<T, F>, "model" | "children" | "className"> & {
    /**
     * The fields: the model's (when no `model` is given) and their labels
     * (`label`, else the name).
     */
    fields: readonly FieldConfig<T>[];
    /** The query to start from (default: an empty AND group). */
    defaultQuery?: QueryDocumentJson<T> | undefined;
    /** Called with the document after every commit. */
    onQueryChange?: ((document: QueryDocument<T>) => void) | undefined;
    /** To the Root: the palette channel. */
    className?: string | undefined;
} & {
    /** A model of the app's own (forwarded to the Root). */
    model?: QueryBuilderModel<T> | undefined;
};

// What every node of the template reads: the fields' labels, and whether
// the builder drags.
const Shape = React.createContext<{
    fields: FieldLabels;
    draggable: boolean;
}>({ fields: [], draggable: false });

function TemplateSimple<
    T extends QueryBuilderTypes = QueryBuilderTypes,
    const F extends readonly AnyFeature[] = [],
>({
    fields,
    defaultQuery,
    onQueryChange,
    className,
    model: given,
    "aria-label": ariaLabel = "Query",
    ...props
}: SimpleProps<T, F>) {
    const [own] = React.useState(
        () =>
            given ??
            createQueryBuilderModel<T>(
                defaultQuery ?? (EMPTY_QUERY as QueryDocumentJson<T>),
                { fields },
            ),
    );
    const model = given ?? own;
    const changed = React.useRef(onQueryChange);
    changed.current = onQueryChange;
    React.useEffect(
        () => model.subscribe(() => changed.current?.(model.get("query-json"))),
        [model],
    );
    const draggable = (props.features ?? []).some(
        (feature) => feature.name === "dragAndDrop",
    );
    const shape = React.useMemo(
        () => ({ fields: fields as FieldLabels, draggable }),
        [fields, draggable],
    );
    return (
        <Shape.Provider value={shape}>
            <Root<T, F> model={model} className={className} {...props}>
                <GroupBlock label={ariaLabel} />
            </Root>
        </Shape.Provider>
    );
}

// A child of a group: a group, or a rule. Outside the components, so the
// package calls it again only for a new child.
function renderChild(child: QueryBuilderChild) {
    return child.type === "group" ? (
        <GroupBlock nodeId={child.id} label="Group" />
    ) : (
        <RuleRow nodeId={child.id} />
    );
}

function GroupBlock({ nodeId, label }: { nodeId?: string; label: string }) {
    const { draggable } = React.useContext(Shape);
    const nested = nodeId !== undefined;
    return (
        <Group nodeId={nodeId} aria-label={label}>
            <Header>
                <Handle aria-label={label} />
                <CombinatorControl />
                <Not />
                <Actions>
                    <AddRule />
                    <AddGroup />
                    {nested ? (
                        <>
                            <Clone />
                            <Remove />
                        </>
                    ) : null}
                </Actions>
            </Header>
            <Rules>{renderChild}</Rules>
            <Empty>
                No rules yet.
                <AddRule />
                <AddGroup />
            </Empty>
            {draggable ? <DropIndicator /> : null}
        </Group>
    );
}

function RuleRow({ nodeId }: { nodeId: string }) {
    const { fields, draggable } = React.useContext(Shape);
    return (
        <Rule nodeId={nodeId}>
            <RuleHandle />
            <FieldSelect fields={fields} />
            <OperatorSelect />
            <ValueSourceSelect />
            <Value fields={fields} />
            <Actions>
                <Clone aria-label="Duplicate rule" />
                <Remove aria-label="Remove rule" />
            </Actions>
            {draggable ? <DropIndicator /> : null}
        </Rule>
    );
}

// A rule's handle, named by its field: "Rule: Age".
function RuleHandle() {
    const { fields } = React.useContext(Shape);
    const { state } = useRuleField();
    return <Handle aria-label={`Rule: ${fieldLabel(fields, state.field)}`} />;
}

export { TemplateSimple };
