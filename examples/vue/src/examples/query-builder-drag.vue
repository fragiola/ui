<script setup lang="ts">
import {
    type Announcement,
    createQueryBuilderModel,
    type FieldConfig,
    type QueryBuilderChild,
    type QueryBuilderModel,
    useRuleField,
} from "@fragiola/query-builder-vue";
import { dragAndDrop } from "@fragiola/query-builder-vue/drag-and-drop";
import { defineComponent, h, ref } from "vue";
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

// A group and a rule of the builder, as render functions: a group renders
// its children through Rules' slot, itself for a child group, so the
// pieces live in this one file. The slot is marked stable (`$stable`): the
// package calls it again only for a new child.
function renderChild({ child }: { child: QueryBuilderChild }) {
    return child.type === "group"
        ? h(GroupBlock, { nodeId: child.id })
        : h(RuleRow, { nodeId: child.id });
}

const GroupBlock = defineComponent({
    props: { nodeId: { type: String, default: undefined } },
    setup(props) {
        return () => {
            const label = props.nodeId ? "Group" : "Tasks filter";
            return h(
                QueryBuilder.Group,
                { nodeId: props.nodeId, "aria-label": label },
                () => [
                    h(QueryBuilder.Header, () => [
                        h(QueryBuilder.Handle, { "aria-label": `Move ${label}` }),
                        h(QueryBuilder.Combinator),
                        h(QueryBuilder.Actions, () => [
                            h(QueryBuilder.AddRule),
                            h(QueryBuilder.AddGroup),
                            props.nodeId
                                ? h(QueryBuilder.Remove, { "aria-label": "Remove group" })
                                : null,
                        ]),
                    ]),
                    h(QueryBuilder.Rules, null, { default: renderChild, $stable: true }),
                    h(QueryBuilder.Empty, () => "Drop a rule here."),
                    h(QueryBuilder.DropIndicator),
                ],
            );
        };
    },
});

const RuleHandle = defineComponent(() => {
    const { state } = useRuleField();
    return () => {
        const field = FIELDS.find((each) => each.name === state.value.field);
        return h(QueryBuilder.Handle, { "aria-label": `Move ${field?.label ?? ""}` });
    };
});

const RuleRow = defineComponent({
    props: { nodeId: { type: String, required: true } },
    setup(props) {
        return () =>
            h(QueryBuilder.Rule, { nodeId: props.nodeId }, () => [
                h(RuleHandle),
                h(QueryBuilder.FieldSelect, { fields: FIELDS }),
                h(QueryBuilder.OperatorSelect),
                h(QueryBuilder.Value),
                h(QueryBuilder.Actions, () => [
                    h(QueryBuilder.Remove, { "aria-label": "Remove rule" }),
                ]),
                h(QueryBuilder.DropIndicator),
            ]);
    },
});

const model = createQueryBuilderModel(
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
const message = ref("");
const announce = (announcement: Announcement) => {
    const words = wordsFor(model, announcement);
    if (words) message.value = words;
};
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-3 bg-palette-base text-palette-contrast">
        <QueryBuilder.Root :model="model" :features="FEATURES" @announce="announce">
            <GroupBlock />
        </QueryBuilder.Root>
        <p role="status" class="sr-only">{{ message }}</p>
    </div>
</template>
