import { Component, computed, input, signal } from "@angular/core";
import {
    type Announcement,
    createQueryBuilderModel,
    type FieldConfig,
    injectRuleField,
    type QueryBuilderModel,
} from "@fragiola/query-builder-angular";
import { dragAndDrop } from "@fragiola/query-builder-angular/drag-and-drop";
import { QUERY_BUILDER } from "#/components/ui/query-builder";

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

// A rule: its handle (named by its field), the field, operator and value,
// Remove, and where a drop would land.
@Component({
    selector: "[exampleRuleRow]",
    imports: [QUERY_BUILDER],
    host: { class: "contents" },
    template: `
        <div [fuiQueryBuilderRule]="nodeId()">
            <button type="button" fuiQueryBuilderHandle [attr.aria-label]="handle()"></button>
            <div fuiQueryBuilderFieldSelect [fields]="fields"></div>
            <div fuiQueryBuilderOperatorSelect></div>
            <div fuiQueryBuilderValue></div>
            <div fuiQueryBuilderActions>
                <button fuiQueryBuilderRemove aria-label="Remove rule"></button>
            </div>
            <ng-template fuiQueryBuilderDropIndicator></ng-template>
        </div>
    `,
})
class RuleRow {
    readonly nodeId = input.required<string>();
    protected readonly fields = FIELDS;
    readonly #field = injectRuleField(() => this.nodeId());
    protected readonly handle = computed(() => {
        const field = FIELDS.find(
            (each) => each.name === this.#field.state().field,
        );
        return `Move ${field?.label ?? ""}`;
    });
}

// A group: its handle, the combinator as the package's button, the
// actions, its children, and where a drop would land. Without `nodeId`, the
// root group.
@Component({
    selector: "[exampleGroupBlock]",
    imports: [QUERY_BUILDER, RuleRow],
    host: { class: "contents" },
    template: `
        <div [fuiQueryBuilderGroup]="nodeId()" [attr.aria-label]="label()">
            <div fuiQueryBuilderHeader>
                <button type="button" fuiQueryBuilderHandle [attr.aria-label]="'Move ' + label()"></button>
                <button type="button" fuiQueryBuilderCombinator></button>
                <div fuiQueryBuilderActions>
                    <button fuiQueryBuilderAddRule></button>
                    <button fuiQueryBuilderAddGroup></button>
                    @if (nodeId()) {
                        <button fuiQueryBuilderRemove aria-label="Remove group"></button>
                    }
                </div>
            </div>
            <div fuiQueryBuilderRules>
                <ng-template let-child>
                    @if (child.type === "group") {
                        <div exampleGroupBlock [nodeId]="child.id"></div>
                    } @else {
                        <div exampleRuleRow [nodeId]="child.id"></div>
                    }
                </ng-template>
            </div>
            <ng-template fuiQueryBuilderEmpty>Drop a rule here.</ng-template>
            <ng-template fuiQueryBuilderDropIndicator></ng-template>
        </div>
    `,
})
class GroupBlock {
    readonly nodeId = input<string>();
    protected readonly label = computed(() =>
        this.nodeId() ? "Group" : "Tasks filter",
    );
}

@Component({
    selector: "example-query-builder-drag",
    imports: [QUERY_BUILDER, GroupBlock],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
            <div [fuiQueryBuilderRoot]="model" [features]="features" (announce)="announce($event)">
                <div exampleGroupBlock></div>
            </div>
            <p role="status" class="sr-only">{{ message() }}</p>
        </div>
    `,
})
export default class QueryBuilderDragExample {
    protected readonly features = FEATURES;
    protected readonly model = createQueryBuilderModel(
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
    );
    protected readonly message = signal("");

    protected announce(announcement: Announcement) {
        const words = wordsFor(this.model, announcement);
        if (words) this.message.set(words);
    }
}
