<script setup lang="ts" generic="T extends QueryBuilderTypes = QueryBuilderTypes">
import {
    type AnyFeature,
    createQueryBuilderModel,
    type FieldConfig,
    type QueryBuilderModel,
    type QueryBuilderTypes,
    type QueryDocument,
    type QueryDocumentJson,
} from "@fragiola/query-builder-vue";
import { computed, type HTMLAttributes, watch } from "vue";
import { cn } from "#/lib/cn";
import type { FieldLabels } from "../labels";
import { Root } from "../parts";
import QueryBuilderGroupBlock from "./query-builder-group-block.vue";

// QueryBuilder.Template.Simple — a whole query builder in one line, from
// its fields:
//
//   const FIELDS = [
//       { name: "name", label: "Name", datatype: "text" },
//       { name: "age", label: "Age", datatype: "number" },
//   ];
//   <QueryBuilder.Template.Simple
//       :fields="FIELDS"
//       aria-label="Members filter"
//       @query-change="(document) => save(document)"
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
// laid out differently) copies this file (and its group block and rule row)
// and edits the parts. Other templates are examples to copy, never registry
// code.
//
// The model: made once from `fields` and `default-query` (an empty AND
// group unless given) when no `model` is given — a model of the app's own
// (`createQueryBuilderModel` with operators, a validator, `maxLevels`) is
// forwarded to the Root, and `fields` then only names the fields. Every
// commit emits `query-change` with the document (`{ version: 1, query }`),
// for storage or a server (React's onQueryChange).
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density, indentation.
// 3. One class, going to the main piece (Root): the palette channel.
//
// Forbidden: renderRule / ruleProps / any *Props bag. Props stay flat.
//
// Ceiling of 7 props; it uses 4, as React's: fields, defaultQuery, the
// `query-change` event and class. Root's own props — model, features,
// `@announce`, aria-label, id, … — are behaviour, forwarded (the other
// attributes fall through to the Root), not template configuration. If an
// eighth is needed, stop and record it.
//
// Names: the root group is named by `aria-label` ("Query" unless given),
// a nested group "Group" (its Duplicate and Remove are read inside it); a
// rule's handle by its field ("Rule: Age"), its actions "Duplicate rule"
// and "Remove rule". The words are the parts' English defaults.

const props = withDefaults(
    defineProps<{
        /**
         * The fields: the model's (when no `model` is given) and their labels
         * (`label`, else the name).
         */
        fields: readonly FieldConfig<T>[];
        /** The query to start from (default: an empty AND group). */
        defaultQuery?: QueryDocumentJson<T>;
        /** To the Root: the palette channel. */
        class?: HTMLAttributes["class"];
        /** A model of the app's own (forwarded to the Root). */
        model?: QueryBuilderModel<T>;
        /** The engine's features (forwarded to the Root). */
        features?: readonly AnyFeature[];
        /** The root group's name. */
        ariaLabel?: string;
    }>(),
    { ariaLabel: "Query" },
);

const emit = defineEmits<{
    /** The document, after every commit. */
    "query-change": [document: QueryDocument<T>];
}>();

const EMPTY_QUERY: QueryDocumentJson = {
    version: 1,
    query: { type: "group", combinator: "and", rules: [] },
};

const own =
    props.model ??
    createQueryBuilderModel<T>(
        props.defaultQuery ?? (EMPTY_QUERY as QueryDocumentJson<T>),
        { fields: props.fields },
    );
const model = computed(() => props.model ?? own);

watch(
    model,
    (current, _, onCleanup) => {
        onCleanup(
            current.subscribe(() =>
                emit("query-change", current.get("query-json")),
            ),
        );
    },
    { immediate: true },
);

const draggable = computed(() =>
    (props.features ?? []).some((feature) => feature.name === "dragAndDrop"),
);
</script>

<template>
    <Root :model="model" :features="props.features" :class="cn(props.class)">
        <QueryBuilderGroupBlock :label="props.ariaLabel" :fields="props.fields as FieldLabels" :draggable="draggable" />
    </Root>
</template>
