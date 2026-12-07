<script setup lang="ts">
import {
    createQueryBuilderModel,
    type QueryBuilderModel,
    type QueryDocument,
} from "@fragiola/query-builder-vue";
import { CircleCheckIcon, PlusIcon, SaveIcon } from "@lucide/vue";
import { computed, type HTMLAttributes, nextTick, ref, shallowRef, useId, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import QueryPanel from "#/blocks/data-03/components/query-panel.vue";
import SavedSegments from "#/blocks/data-03/components/saved-segments.vue";
import SegmentEditor from "#/blocks/data-03/components/segment-editor.vue";
import SegmentResults from "#/blocks/data-03/components/segment-results.vue";
import {
    CUSTOMERS,
    FIELDS,
    hasValue,
    NEW_SEGMENT,
    SEGMENTS,
    type Segment,
    saveSegment,
    selects,
} from "#/blocks/data-03/data";
import { cn } from "#/lib/cn";
import { Toast, type ToastData } from "#/ui/toast";

// Data 03 — an audience segment builder: a segment's name and its query on
// the Query Builder over a customers schema (text, number, date, enum and
// boolean fields, nested groups, NOT, drag and drop to reorder), the live
// count and the matching customers in a table with pages, and the query as
// SQL and MongoDB, each with a copy button. "Save segment" checks the name
// and every rule (a rule without a value is red) before it saves and ends
// in a toast; the saved segments load back into the builder. From 72rem
// the results stand beside the builder; narrower they go under it.
// Everything runs on the fixtures in `data.ts`.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const modelOf = (segment: Segment) =>
    createQueryBuilderModel(segment.query, {
        fields: FIELDS,
        validator: hasValue,
    });

type Editing = {
    /** the saved segment shown, or `new` */
    id: string;
    model: QueryBuilderModel;
    /** a new key for every segment loaded: the builder starts over */
    key: number;
};

// The queue, made here and handed to the Provider (one SFC: the block has
// no inner component to read it from inside).
const toasts = Toast.createToastManager<ToastData>();
const titleId = useId();
const editor = useTemplateRef<InstanceType<typeof SegmentEditor>>("editor");
const segments = shallowRef(SEGMENTS);
// Replaced, never mutated: the model is the package's own object.
const editing = shallowRef<Editing>({
    id: SEGMENTS[0]?.id ?? NEW_SEGMENT.id,
    model: modelOf(SEGMENTS[0] ?? NEW_SEGMENT),
    key: 0,
});
const name = ref(SEGMENTS[0]?.name ?? "");
const nameError = ref("");
const rulesError = ref("");
const query = shallowRef<QueryDocument>(editing.value.model.get("query-json"));
const page = ref(1);
const pending = ref(false);

const matching = computed(() => CUSTOMERS.filter((customer) => selects(customer, query.value.query)));

const focusName = () => editor.value?.nameInput()?.focus();

const load = async (segment: Segment) => {
    const model = modelOf(segment);
    editing.value = { id: segment.id, model, key: editing.value.key + 1 };
    name.value = segment.name;
    query.value = model.get("query-json");
    nameError.value = "";
    rulesError.value = "";
    page.value = 1;
    // What changed is the segment: the focus goes to its name (the new
    // editor's, once it is mounted).
    await nextTick();
    requestAnimationFrame(focusName);
};

const change = (document: QueryDocument) => {
    query.value = document;
    page.value = 1;
    if (rulesError.value && editing.value.model.is("query-valid")) rulesError.value = "";
};

const changeName = (next: string) => {
    name.value = next;
    if (next.trim()) nameError.value = "";
};

async function save() {
    const trimmed = name.value.trim();
    const nameProblem = trimmed ? "" : "Give the segment a name.";
    const rulesProblem = editing.value.model.is("query-valid")
        ? ""
        : "Some rules have no value: fill them in or remove them.";
    nameError.value = nameProblem;
    rulesError.value = rulesProblem;
    if (nameProblem) {
        focusName();
        return;
    }
    if (rulesProblem) {
        // The first rule shown red: its value, else its first control.
        const rule = editor.value?.builder()?.querySelector("[data-query-builder-part=rule][data-invalid]");
        (
            rule?.querySelector<HTMLElement>('input[aria-label="Value"]') ??
            rule?.querySelector<HTMLElement>("button, input")
        )?.focus();
        return;
    }
    pending.value = true;
    const id = editing.value.id === NEW_SEGMENT.id ? `segment-${Date.now()}` : editing.value.id;
    const saved = await saveSegment({
        id,
        name: trimmed,
        query: editing.value.model.get("query-json"),
    });
    pending.value = false;
    segments.value = segments.value.some((each) => each.id === id)
        ? segments.value.map((each) => (each.id === id ? saved : each))
        : [...segments.value, saved];
    editing.value = { ...editing.value, id };
    name.value = trimmed;
    toasts.add({
        title: "Segment saved",
        description: `${trimmed} selects ${matching.value.length} of ${CUSTOMERS.length} customers.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            :class="
                cn(
                    'palette-surface @container flex w-full flex-col gap-6 bg-palette-base p-4 text-palette-contrast sm:p-6',
                    props.class,
                )
            "
        >
            <header class="flex flex-wrap items-end justify-between gap-4">
                <div class="flex flex-col gap-1">
                    <Text.Heading :id="titleId">Audience segments</Text.Heading>
                    <p aria-live="polite" class="text-sm text-palette-accent/85">
                        <span class="font-medium text-palette-contrast tabular-nums">{{ matching.length }}</span> of {{ CUSTOMERS.length }} customers match</p>
                </div>
                <div class="flex w-full flex-wrap items-center gap-2 @xl:w-auto">
                    <SavedSegments
                        :segments="segments"
                        :value="editing.id === NEW_SEGMENT.id ? null : editing.id"
                        @load="load"
                    />
                    <Clickable.Button variant="outline" class="flex-1 @xl:flex-none" @click="load(NEW_SEGMENT)">
                        <PlusIcon />
                        New
                    </Clickable.Button>
                    <Clickable.Button class="palette-neutral flex-1 @xl:flex-none" :disabled="pending" @click="save">
                        <SaveIcon />
                        {{ pending ? "Saving…" : "Save segment" }}
                    </Clickable.Button>
                </div>
            </header>
            <div class="grid min-w-0 gap-6 @6xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @6xl:items-start">
                <SegmentEditor
                    ref="editor"
                    :key="editing.key"
                    :model="editing.model"
                    :name="name"
                    :name-error="nameError"
                    :rules-error="rulesError"
                    @name-change="changeName"
                    @query-change="change"
                />
                <SegmentResults
                    class="@6xl:col-start-2 @6xl:row-span-2 @6xl:row-start-1"
                    :customers="matching"
                    :page="page"
                    @page-change="(to: number) => (page = to)"
                />
                <QueryPanel class="@6xl:col-start-1" :query="query" />
            </div>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
