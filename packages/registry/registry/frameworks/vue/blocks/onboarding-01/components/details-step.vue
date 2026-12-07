<script setup lang="ts">
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import StepHeading from "#/blocks/onboarding-01/components/step-heading.vue";
import {
    DOMAIN,
    detailsErrors,
    type Setup,
    slugOf,
    TEAM_SIZES,
} from "#/blocks/onboarding-01/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Select } from "#/ui/select";

const SIZE_ITEMS = Object.fromEntries(TEAM_SIZES.map((size) => [size, size]));

// The first step: the workspace's name, its URL (suggested from the name
// until it is edited) and the team's size. Continue checks the three, says
// what is wrong under each and moves the focus to the first; a valid step
// emits `done`.
const props = defineProps<{ setup: Setup }>();
const emit = defineEmits<{ change: [patch: Partial<Setup>]; done: [] }>();

const id = useId();
type Errors = ReturnType<typeof detailsErrors>;
const errors = ref<Errors>({});
// The URL follows the name until the user writes one of their own.
const slugEdited = ref(false);
const clear = (key: keyof Errors) => {
    const { [key]: _cleared, ...rest } = errors.value;
    errors.value = rest;
};

function changeName(name: string) {
    emit("change", slugEdited.value ? { name } : { name, slug: slugOf(name) });
    clear("name");
    if (!slugEdited.value) clear("slug");
}

function changeSlug(slug: string) {
    slugEdited.value = true;
    emit("change", { slug });
    clear("slug");
}

function changeSize(size: unknown) {
    emit("change", { size: size === null ? null : String(size) });
    clear("size");
}

function submit(event: SubmitEvent) {
    event.preventDefault();
    const found = detailsErrors(props.setup);
    errors.value = found;
    const first = (["name", "slug", "size"] as const).find((key) => found[key]);
    if (first) {
        (event.currentTarget as HTMLFormElement)
            .querySelector<HTMLElement>(`[data-field="${first}"]`)
            ?.focus();
        return;
    }
    emit("done");
}
</script>

<template>
    <Form novalidate :aria-labelledby="`${id}-title`" @submit="submit">
        <StepHeading
            :index="0"
            :id="`${id}-title`"
            title="Workspace details"
            description="What your team will see when they sign in."
        />
        <Field.Root :invalid="Boolean(errors.name)">
            <Field.Label>Workspace name</Field.Label>
            <Field.Row>
                <Field.Body>
                    <Input
                        data-field="name"
                        name="name"
                        autocomplete="organization"
                        placeholder="Acme"
                        :value="props.setup.name"
                        @update:value="changeName"
                    />
                </Field.Body>
            </Field.Row>
            <Field.Error v-if="errors.name" match>{{ errors.name }}</Field.Error>
        </Field.Root>
        <Field.Root :invalid="Boolean(errors.slug)">
            <Field.Label>Workspace URL</Field.Label>
            <Field.Row>
                <Field.Addon side="inline-start">{{ DOMAIN }}</Field.Addon>
                <Field.Body>
                    <Input
                        data-field="slug"
                        name="slug"
                        autocapitalize="none"
                        :spellcheck="false"
                        :value="props.setup.slug"
                        @update:value="changeSlug"
                    />
                </Field.Body>
            </Field.Row>
            <Field.Error v-if="errors.slug" match>{{ errors.slug }}</Field.Error>
        </Field.Root>
        <Field.Root :invalid="Boolean(errors.size)">
            <Field.Label :id="`${id}-size`">Team size</Field.Label>
            <Select.Root
                :items="SIZE_ITEMS"
                :value="props.setup.size"
                @update:value="changeSize"
            >
                <Select.Trigger
                    data-field="size"
                    :aria-labelledby="`${id}-size`"
                    class="w-full @md:w-56"
                >
                    <Select.Value placeholder="Choose a size" />
                </Select.Trigger>
                <Select.Content>
                    <Select.Item v-for="size in TEAM_SIZES" :key="size" :value="size">
                        {{ size }}
                    </Select.Item>
                </Select.Content>
            </Select.Root>
            <Field.Error v-if="errors.size" match>{{ errors.size }}</Field.Error>
        </Field.Root>
        <div class="flex justify-end">
            <Clickable.Button type="submit" class="palette-neutral">Continue</Clickable.Button>
        </div>
    </Form>
</template>
