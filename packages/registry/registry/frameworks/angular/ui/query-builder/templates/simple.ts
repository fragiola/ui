import {
    Component,
    computed,
    effect,
    inject,
    input,
    output,
    untracked,
} from "@angular/core";
import {
    type Announcement,
    type AnyFeature,
    createQueryBuilderModel,
    type FieldConfig,
    injectRuleField,
    type QueryBuilderModel,
    type QueryDocument,
    type QueryDocumentJson,
} from "@fragiola/query-builder-angular";
import { cn } from "#/lib/cn";
import {
    QueryBuilderAddGroup,
    QueryBuilderAddRule,
    QueryBuilderClone,
    QueryBuilderRemove,
} from "../controls/actions";
import { QueryBuilderCombinatorControl } from "../controls/combinator-control";
import {
    QueryBuilderFieldSelect,
    QueryBuilderOperatorSelect,
    QueryBuilderValueSourceSelect,
} from "../controls/selects";
import { fieldLabel } from "../labels";
import {
    QueryBuilderActions,
    QueryBuilderDropIndicator,
    QueryBuilderEmpty,
    QueryBuilderGroup,
    QueryBuilderHandle,
    QueryBuilderHeader,
    QueryBuilderNot,
    QueryBuilderRoot,
    QueryBuilderRule,
    QueryBuilderRules,
} from "../parts";
import { QueryBuilderValue } from "../values/value";

// QueryBuilder.Template.Simple, in Angular (React's:
// ui/query-builder/templates/simple.tsx) — a whole query builder in one
// element, from its fields:
//
//   readonly fields = [
//       { name: "name", label: "Name", datatype: "text" },
//       { name: "age", label: "Age", datatype: "number" },
//   ];
//   <div fuiQueryBuilderTemplateSimple
//       [fields]="fields"
//       aria-label="Members filter"
//       (queryChange)="save($event)"></div>
//
// The root group and every group inside it, recursively: a header (the
// handle, the combinator as a segmented control, NOT, and the actions —
// Rule, Group, then Duplicate and Remove on a nested group), the children,
// and the empty state with its actions. Each rule is a row: its handle, the
// field, operator, value-source (when the field allows two) and value
// controls, then Duplicate and Remove. With dragAndDrop() in `features`, a
// drop indicator in every node — read from the features, never from an
// appearance input. It is assembled from the QUERY_BUILDER parts and
// nothing else: a builder that outgrows it (other words, a toolbar, a rule
// laid out differently) copies this file and edits the parts. Other
// templates are examples to copy, never registry code.
//
// The model: made once from `fields` and `defaultQuery` (an empty AND group
// unless given) when no `model` is given — a model of the app's own
// (`createQueryBuilderModel` with operators, a validator, `maxLevels`) is
// forwarded to the Root, and `fields` then only names the fields. Every
// commit emits `(queryChange)` with the document (`{ version: 1, query }`),
// for storage or a server.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance inputs — no variant, size, color, density, indentation.
// 3. One class, going to the main piece (Root): the palette channel.
//
// Forbidden: renderRule / ruleProps / any *Props bag. Inputs stay flat.
//
// Ceiling of 7; it uses 4, as React's: fields, defaultQuery, the
// `queryChange` output (React's onQueryChange) and class. Root's own
// inputs and outputs — model, features, `(announce)`, aria-label — are
// behaviour, forwarded, not template configuration. The component's own
// element is `contents`: the Root is the box it renders, around a model it
// may make itself (a directive's input could not take one made here).
//
// Names: the root group is named by `aria-label` ("Query" unless given),
// a nested group "Group" (its Duplicate and Remove are read inside it); a
// rule's handle by its field ("Rule: Age"), its actions "Duplicate rule"
// and "Remove rule". The words are the parts' English defaults.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const EMPTY_QUERY: QueryDocumentJson = {
    version: 1,
    query: { type: "group", combinator: "and", rules: [] },
};

/**
 * A rule: its handle (named by its field: "Rule: Age"), its controls and
 * its actions, in the Rule part (its own element `contents`).
 */
@Component({
    selector: "[fuiQueryBuilderRuleRow]",
    imports: [
        QueryBuilderHandle,
        QueryBuilderFieldSelect,
        QueryBuilderOperatorSelect,
        QueryBuilderValueSourceSelect,
        QueryBuilderValue,
        QueryBuilderActions,
        QueryBuilderClone,
        QueryBuilderRemove,
        QueryBuilderDropIndicator,
        QueryBuilderRule,
    ],
    host: { class: "contents" },
    template: `
        <div [fuiQueryBuilderRule]="nodeId()">
            <button type="button" fuiQueryBuilderHandle [attr.aria-label]="handle()"></button>
            <div fuiQueryBuilderFieldSelect [fields]="shape.fields()"></div>
            <div fuiQueryBuilderOperatorSelect></div>
            <div fuiQueryBuilderValueSourceSelect></div>
            <div fuiQueryBuilderValue [fields]="shape.fields()"></div>
            <div fuiQueryBuilderActions>
                <button fuiQueryBuilderClone aria-label="Duplicate rule"></button>
                <button fuiQueryBuilderRemove aria-label="Remove rule"></button>
            </div>
            @if (shape.draggable()) {
                <ng-template fuiQueryBuilderDropIndicator></ng-template>
            }
        </div>
    `,
})
class QueryBuilderRuleRow {
    readonly nodeId = input.required<string>();
    protected readonly shape = inject(QueryBuilderTemplateSimple);
    readonly #ruleField = injectRuleField(() => this.nodeId());
    protected readonly handle = computed(
        () =>
            `Rule: ${fieldLabel(this.shape.fields(), this.#ruleField.state().field)}`,
    );
}

/**
 * A group: its header, its children (a group or a rule each), its empty
 * state, in the Group part (its own element `contents`). Without `nodeId`,
 * the root group.
 */
@Component({
    selector: "[fuiQueryBuilderGroupBlock]",
    imports: [
        QueryBuilderHeader,
        QueryBuilderHandle,
        QueryBuilderCombinatorControl,
        QueryBuilderNot,
        QueryBuilderActions,
        QueryBuilderAddRule,
        QueryBuilderAddGroup,
        QueryBuilderClone,
        QueryBuilderRemove,
        QueryBuilderRules,
        QueryBuilderEmpty,
        QueryBuilderDropIndicator,
        QueryBuilderRuleRow,
        QueryBuilderGroup,
    ],
    host: { class: "contents" },
    template: `
        <div [fuiQueryBuilderGroup]="nodeId()" [attr.aria-label]="label()">
            <div fuiQueryBuilderHeader>
                <button type="button" fuiQueryBuilderHandle [attr.aria-label]="label()"></button>
                <div fuiQueryBuilderCombinatorControl></div>
                <button type="button" fuiQueryBuilderNot></button>
                <div fuiQueryBuilderActions>
                    <button fuiQueryBuilderAddRule></button>
                    <button fuiQueryBuilderAddGroup></button>
                    @if (nodeId() !== undefined) {
                        <button fuiQueryBuilderClone></button>
                        <button fuiQueryBuilderRemove></button>
                    }
                </div>
            </div>
            <div fuiQueryBuilderRules>
                <ng-template let-child>
                    @if (child.type === "group") {
                        <div fuiQueryBuilderGroupBlock [nodeId]="child.id" label="Group"></div>
                    } @else {
                        <div fuiQueryBuilderRuleRow [nodeId]="child.id"></div>
                    }
                </ng-template>
            </div>
            <ng-template fuiQueryBuilderEmpty>No rules yet.<button fuiQueryBuilderAddRule></button><button fuiQueryBuilderAddGroup></button></ng-template>
            @if (shape.draggable()) {
                <ng-template fuiQueryBuilderDropIndicator></ng-template>
            }
        </div>
    `,
})
class QueryBuilderGroupBlock {
    readonly nodeId = input<string>();
    readonly label = input.required<string>();
    protected readonly shape = inject(QueryBuilderTemplateSimple);
}

@Component({
    selector: "[fuiQueryBuilderTemplateSimple]",
    imports: [QueryBuilderRoot, QueryBuilderGroupBlock],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <div [fuiQueryBuilderRoot]="resolved()" [features]="features()" (announce)="announce.emit($event)" [class]="rootClass()">
            <div fuiQueryBuilderGroupBlock [label]="label()"></div>
        </div>
    `,
})
export class QueryBuilderTemplateSimple {
    /**
     * The fields: the model's (when no `model` is given) and their labels
     * (`label`, else the name).
     */
    readonly fields = input.required<readonly FieldConfig[]>();
    /** The query to start from (default: an empty AND group). */
    readonly defaultQuery = input<QueryDocumentJson>();
    /** To the Root: the palette channel. */
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** A model of the app's own (forwarded to the Root). */
    readonly model = input<QueryBuilderModel>();
    /** The engine's features (forwarded to the Root). */
    readonly features = input<readonly AnyFeature[]>();
    /** The root group's name. */
    readonly label = input("Query", { alias: "aria-label" });
    /** The document, after every commit. */
    readonly queryChange = output<QueryDocument>();
    /** What the engine announces (forwarded from the Root). */
    readonly announce = output<Announcement>();

    // Made once, the first time it is read, and only when no model is given.
    readonly #own = computed(() =>
        createQueryBuilderModel(untracked(this.defaultQuery) ?? EMPTY_QUERY, {
            fields: untracked(this.fields),
        }),
    );
    protected readonly resolved = computed(() => this.model() ?? this.#own());
    protected readonly rootClass = computed(() => cn(this.userClass()));
    /** Whether the builder drags: every node then has a drop indicator. */
    readonly draggable = computed(() =>
        (this.features() ?? []).some(
            (feature) => feature.name === "dragAndDrop",
        ),
    );

    constructor() {
        effect((onCleanup) => {
            const model = this.resolved();
            onCleanup(
                model.subscribe(() =>
                    this.queryChange.emit(model.get("query-json")),
                ),
            );
        });
    }
}
