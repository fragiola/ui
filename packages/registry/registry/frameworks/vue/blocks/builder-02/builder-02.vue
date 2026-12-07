<script setup lang="ts">
import { type DropDetails, type Layout, useGridLayoutRef } from "@fragiola/grid-layout-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useId, useTemplateRef } from "vue";
import { Text } from "#/atoms/text";
import FieldPalette from "#/blocks/builder-02/components/field-palette.vue";
import FieldProperties from "#/blocks/builder-02/components/field-properties.vue";
import FormCanvas from "#/blocks/builder-02/components/form-canvas.vue";
import FormPreview from "#/blocks/builder-02/components/form-preview.vue";
import SchemaDialog from "#/blocks/builder-02/components/schema-dialog.vue";
import { useWide } from "#/blocks/builder-02/components/use-wide";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    type FormField,
    newField,
    START_FIELDS,
    START_LAYOUT,
} from "#/blocks/builder-02/data";
import { cn } from "#/lib/cn";
import { Splitter } from "#/ui/splitter";
import { Tabs } from "#/ui/tabs";
import { Toast } from "#/ui/toast";

// Builder 02 — a form the user assembles: a palette of fields to add to a
// one-column Grid Layout canvas and reorder (by drag or keyboard), a
// properties panel beside it in a Splitter for the selected field's label,
// placeholder, required and options, a preview tab with the working form,
// and the schema as JSON in a dialog. Below 900px of its own width the
// palette, the canvas and the properties stack in one scrolling column.
//
// The block owns the form: the fields by id, and their order as the
// canvas's layout (controlled). Saving the schema is the app's.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const gridLayoutRef = useGridLayoutRef();
const root = useTemplateRef<HTMLDivElement>("root");
const wide = useWide(root, 900);
const canvas = useTemplateRef<HTMLDivElement>("canvas");
const panel = useTemplateRef<HTMLDivElement>("panel");
const hintId = useId();
// Replaced, never mutated (as React's state).
const fields = shallowRef<Record<string, FormField>>(START_FIELDS);
const layout = shallowRef<Layout>(START_LAYOUT);
const selectedId = ref<string>();
const next = ref(Object.keys(START_FIELDS).length + 1);
const message = ref("");

const ordered = computed(() =>
    [...layout.value]
        .sort((a, b) => a.y - b.y)
        .flatMap((item) => (fields.value[item.id] ? [fields.value[item.id] as FormField] : [])),
);
const nextId = computed(() => `field-${next.value}`);

const created = (id: string, kind: FieldKind) => {
    fields.value = { ...fields.value, [id]: newField(id, kind) };
    selectedId.value = id;
    next.value += 1;
    message.value = `${FIELD_KINDS[kind].title} field added. Its properties are open.`;
};
const drop = ({ item, data }: DropDetails) => created(item.id, data as FieldKind);
const append = (kind: FieldKind) => {
    const bottom = Math.max(0, ...layout.value.map((item) => item.y + item.h));
    const id = nextId.value;
    layout.value = [...layout.value, { id, x: 0, y: bottom, w: 1, h: FIELD_ROWS }];
    created(id, kind);
};
const remove = (id: string) => {
    const label = fields.value[id]?.label || "Field";
    layout.value = layout.value.filter((item) => item.id !== id);
    const { [id]: _removed, ...rest } = fields.value;
    fields.value = rest;
    if (selectedId.value === id) selectedId.value = undefined;
    message.value = `${label} removed.`;
    // The focus was on a button of the removed field: it goes to the
    // first card's handle, so the keyboard stays on the canvas.
    requestAnimationFrame(() => {
        const handle = canvas.value?.querySelector<HTMLElement>("[data-grid-layout-part=drag-handle]");
        // No card left: back to the first drag source.
        const source = canvas.value?.ownerDocument.querySelector<HTMLElement>("[data-slot=grid-layout-drag-source]");
        (handle ?? source)?.focus();
    });
};
// Editing a field moves the focus to its label in the properties panel
// (below the canvas on a phone, scrolled to).
const select = (id: string | undefined) => {
    selectedId.value = id;
    if (!id) return;
    requestAnimationFrame(() => panel.value?.querySelector<HTMLElement>("input")?.focus());
};
const update = (field: FormField) => {
    fields.value = { ...fields.value, [field.id]: field };
};
const setLayout = (next: Layout) => {
    layout.value = next;
};
const setMessage = (next: string) => {
    message.value = next;
};
const selected = computed(() => (selectedId.value ? fields.value[selectedId.value] : undefined));
</script>

<template>
    <Toast.Provider>
        <div
            ref="root"
            :class="
                cn(
                    'palette-surface flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast',
                    props.class,
                )
            "
        >
            <Tabs.Root default-value="build" class="flex min-h-0 flex-1 flex-col gap-0">
                <header class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
                    <div class="flex min-w-0 flex-1 basis-48 flex-col">
                        <Text.Heading class="text-lg">Form builder</Text.Heading>
                        <p role="status" class="min-h-5 text-sm text-palette-accent/85">{{ message }}</p>
                    </div>
                    <Tabs.List aria-label="Builder views">
                        <Tabs.Tab value="build">Build</Tabs.Tab>
                        <Tabs.Tab value="preview">Preview</Tabs.Tab>
                        <Tabs.Indicator />
                    </Tabs.List>
                    <SchemaDialog :fields="ordered" />
                </header>
                <Tabs.Panel value="build" class="min-h-0 flex-1">
                    <div v-if="wide" class="flex h-full min-h-0">
                        <div class="w-60 shrink-0 overflow-auto border-e border-palette-line">
                            <FieldPalette
                                :grid-layout-ref="gridLayoutRef"
                                :next-id="nextId"
                                :hint-id="hintId"
                                @append="append"
                            />
                        </div>
                        <Splitter.Template.Simple class="h-full min-w-0 flex-1">
                            <Splitter.Panel id="canvas" min-size="40%">
                                <div class="h-full overflow-auto">
                                    <div ref="canvas">
                                        <FormCanvas
                                            :grid-layout-ref="gridLayoutRef"
                                            :layout="layout"
                                            :fields="fields"
                                            :selected-id="selectedId"
                                            :hint-id="hintId"
                                            @update:layout="setLayout"
                                            @select="select"
                                            @remove="remove"
                                            @drop="drop"
                                            @message="setMessage"
                                        />
                                    </div>
                                </div>
                            </Splitter.Panel>
                            <Splitter.Panel id="properties" default-size="38%" min-size="28%">
                                <div class="h-full overflow-auto">
                                    <div ref="panel">
                                        <FieldProperties :field="selected" @change="update" @remove="remove" />
                                    </div>
                                </div>
                            </Splitter.Panel>
                        </Splitter.Template.Simple>
                    </div>
                    <div v-else class="flex h-full flex-col overflow-auto">
                        <div class="border-b border-palette-line">
                            <FieldPalette
                                :grid-layout-ref="gridLayoutRef"
                                :next-id="nextId"
                                :hint-id="hintId"
                                @append="append"
                            />
                        </div>
                        <div ref="canvas">
                            <FormCanvas
                                :grid-layout-ref="gridLayoutRef"
                                :layout="layout"
                                :fields="fields"
                                :selected-id="selectedId"
                                :hint-id="hintId"
                                @update:layout="setLayout"
                                @select="select"
                                @remove="remove"
                                @drop="drop"
                                @message="setMessage"
                            />
                        </div>
                        <div class="border-t border-palette-line">
                            <div ref="panel">
                                <FieldProperties :field="selected" @change="update" @remove="remove" />
                            </div>
                        </div>
                    </div>
                </Tabs.Panel>
                <Tabs.Panel value="preview" class="min-h-0 flex-1 overflow-auto p-4">
                    <FormPreview :fields="ordered" />
                </Tabs.Panel>
            </Tabs.Root>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
