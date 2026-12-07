<script setup lang="ts">
import type { QueryBuilderModel, QueryDocument } from "@fragiola/query-builder-vue";
import { dragAndDrop } from "@fragiola/query-builder-vue/drag-and-drop";
import { type ComponentPublicInstance, useId, useTemplateRef } from "vue";
import { Input } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import { FIELDS } from "#/blocks/data-03/data";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { QueryBuilder } from "#/ui/query-builder";

// The features are fixed for the builder's life: declared once.
const FEATURES = [dragAndDrop()];

// The segment being edited: its name, then its query on the Query Builder —
// nested groups joined by AND or OR, NOT, a rule per condition over the
// customers' fields, every node dragged by its grip (or Space on it, the
// arrows, Enter) to reorder. A rule without a value is marked invalid by
// the model and shown red; the message under the builder says why once
// "Save segment" found one. Every edit emits `query-change` with the
// document. The name's input and the builder's box are exposed
// (`nameInput()`, `builder()`), as React's refs.
const props = defineProps<{
    model: QueryBuilderModel;
    name: string;
    nameError: string;
    rulesError: string;
}>();

const emit = defineEmits<{
    "name-change": [name: string];
    "query-change": [document: QueryDocument];
}>();

const titleId = useId();
const input = useTemplateRef<ComponentPublicInstance>("input");
const box = useTemplateRef<HTMLDivElement>("box");

defineExpose({
    nameInput: () => (input.value?.$el as HTMLInputElement | undefined) ?? null,
    builder: () => box.value,
});
</script>

<template>
    <Card.Root role="region" :aria-labelledby="titleId" class="min-w-0">
        <Card.Header class="px-4 @lg:px-6">
            <Card.Title :id="titleId" as="h2">Segment</Card.Title>
            <Card.Description>The customers who meet these conditions.</Card.Description>
        </Card.Header>
        <Card.Content class="px-4 @lg:px-6 flex flex-col gap-4">
            <Field.Root :invalid="Boolean(props.nameError)" class="@xl:max-w-sm">
                <Field.Label>Name</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            ref="input"
                            name="segment-name"
                            autocomplete="off"
                            placeholder="High-value customers"
                            :value="props.name"
                            @update:value="(value: string) => emit('name-change', value)"
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Error v-if="props.nameError" match>{{ props.nameError }}</Field.Error>
            </Field.Root>
            <div ref="box" class="min-w-0">
                <QueryBuilder.Template.Simple
                    :model="props.model"
                    :fields="FIELDS"
                    :features="FEATURES"
                    aria-label="Conditions"
                    @query-change="(document: QueryDocument) => emit('query-change', document)"
                />
            </div>
            <p v-if="props.rulesError" role="alert">
                <Text.Error>{{ props.rulesError }}</Text.Error>
            </p>
        </Card.Content>
    </Card.Root>
</template>
