<script setup lang="ts">
import { ref, useId, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import type { Card, PlainDate } from "#/blocks/project-02/data";
import { DatePicker } from "#/ui/date-picker";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { TagsInput } from "#/ui/tags-input";

type Draft = {
    title: string;
    description: string;
    labels: string[];
    due: PlainDate | null;
};

const draftOf = (card: Card | null): Draft => ({
    title: card?.title ?? "",
    description: card?.description ?? "",
    labels: [...(card?.labels ?? [])],
    due: card?.due ?? null,
});

// A card's dialog: its title (required), its description, its labels
// (typed, Enter or a comma adds one) and its due date. Opened from code: a
// card's title or its menu's Edit. Saving hands the card back (`@save`),
// which closes it; the focus goes back to what opened it.
const props = defineProps<{ open: boolean; card: Card | null }>();

const emit = defineEmits<{
    openChange: [open: boolean];
    save: [card: Card];
}>();

const id = useId();
const draft = ref<Draft>(draftOf(props.card));
const error = ref("");
// A new card to edit starts a new draft, before the dialog renders.
watch([() => props.card, () => props.open], () => {
    if (!props.open) return;
    draft.value = draftOf(props.card);
    error.value = "";
});

const change = (patch: Partial<Draft>) => {
    draft.value = { ...draft.value, ...patch };
};

function save(event: SubmitEvent) {
    event.preventDefault();
    const card = props.card;
    if (!card) return;
    if (!draft.value.title.trim()) {
        error.value = "Give the card a title.";
        (event.currentTarget as HTMLFormElement).querySelector<HTMLInputElement>('[name="title"]')?.focus();
        return;
    }
    emit("save", {
        ...card,
        title: draft.value.title.trim(),
        description: draft.value.description.trim(),
        labels: draft.value.labels,
        due: draft.value.due,
    });
}
</script>

<template>
    <Dialog.Root :open="props.open" @update:open="(open: boolean) => emit('openChange', open)">
        <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Content>
                <Form novalidate class="contents" @submit="save">
                    <Dialog.Header>
                        <Dialog.Title>Edit card</Dialog.Title>
                        <Dialog.Description>Its title, what it is about, its labels and when it is due.</Dialog.Description>
                    </Dialog.Header>
                    <Dialog.Body class="flex flex-col gap-4">
                        <Field.Root :invalid="Boolean(error)">
                            <Field.Label>Title</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Input
                                        name="title"
                                        autocomplete="off"
                                        :value="draft.title"
                                        @update:value="
                                            (title: string) => {
                                                change({ title });
                                                error = '';
                                            }
                                        "
                                    />
                                </Field.Body>
                            </Field.Row>
                            <Field.Error v-if="error" match>{{ error }}</Field.Error>
                        </Field.Root>
                        <Field.Root>
                            <Field.Label>Description</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Textarea
                                        name="description"
                                        :rows="3"
                                        placeholder="What is it about?"
                                        :value="draft.description"
                                        @update:value="(description: string) => change({ description })"
                                    />
                                </Field.Body>
                            </Field.Row>
                        </Field.Root>
                        <Field.Root>
                            <Field.Label :for="`${id}-labels`">Labels</Field.Label>
                            <TagsInput.Template.Simple
                                :id="`${id}-labels`"
                                :value="draft.labels"
                                placeholder="Add a label…"
                                @update:value="(labels: string[]) => change({ labels })"
                            />
                            <Field.Description>Enter or a comma adds one: Bug, Feature, Design, Docs, Infra.</Field.Description>
                        </Field.Root>
                        <Field.Root>
                            <Field.Label :id="`${id}-due-label`">Due date</Field.Label>
                            <DatePicker.Template.Simple
                                :id="`${id}-due-trigger`"
                                :aria-labelledby="`${id}-due-label ${id}-due-trigger`"
                                :value="draft.due"
                                placeholder="No due date"
                                @update:value="(due: PlainDate | null) => change({ due })"
                            />
                        </Field.Root>
                    </Dialog.Body>
                    <Dialog.Footer>
                        <Dialog.Close variant="outline" size="md">Cancel</Dialog.Close>
                        <Clickable.Button type="submit" class="palette-neutral">Save card</Clickable.Button>
                    </Dialog.Footer>
                </Form>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>
</template>
