<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { type ComponentPublicInstance, ref, useId, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import { FORM_TITLE, type FormField, nameOf, submitForm } from "#/blocks/builder-02/data";
import { Checkbox } from "#/ui/checkbox";
import { DatePicker } from "#/ui/date-picker";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Radio, RadioGroup } from "#/ui/radio";
import { Select } from "#/ui/select";
import { Spinner } from "#/ui/spinner";
import { Switch } from "#/ui/switch";
import { Toast, type ToastData } from "#/ui/toast";

type PlainDate = { year: number; month: number; day: number };
type Value = string | boolean | PlainDate | null;

// The form as a respondent sees it, rendered from the fields: each kind is
// its registry control, with its label, placeholder and options. Submit
// checks every required field, says what is missing under it and moves the
// focus to the first; a complete form waits on `submitForm` and ends in a
// toast. Remount it (a new `key`) to clear it.
const props = defineProps<{ fields: FormField[] }>();

const toasts = Toast.useToastManager<ToastData>();
const form = useTemplateRef<ComponentPublicInstance>("form");
const baseId = useId();
// Replaced, never mutated (as React's state).
const values = ref<Record<string, Value>>({});
const errors = ref<Record<string, string>>({});
const pending = ref(false);

const set = (id: string, value: Value) => {
    values.value = { ...values.value, [id]: value };
    const { [id]: _cleared, ...rest } = errors.value;
    errors.value = rest;
};
const filled = (field: FormField) => {
    const value = values.value[field.id];
    if (typeof value === "string") return value.trim() !== "";
    return Boolean(value);
};

// What each field shows, from the field and its value.
const idOf = (field: FormField) => `${baseId}-${field.id}`;
const valueOf = (field: FormField): Value => values.value[field.id] ?? null;
const shownOf = (field: FormField) => `${field.label || "Untitled field"}${field.required ? " *" : ""}`;
const textOf = (field: FormField) => {
    const value = valueOf(field);
    return typeof value === "string" ? value : "";
};
const dateOf = (field: FormField) => {
    const value = valueOf(field);
    return value && typeof value === "object" ? value : null;
};
const requiredOf = (field: FormField) => field.required || undefined;
// An option is its value: blank lines and repeats are left out.
const optionsOf = (field: FormField) => [...new Set(field.options.map((option) => option.trim()))].filter(Boolean);

async function submit(event: Event) {
    event.preventDefault();
    if (pending.value) return;
    const found: Record<string, string> = {};
    for (const field of props.fields) {
        if (field.required && !filled(field))
            found[field.id] =
                field.kind === "checkbox" || field.kind === "switch"
                    ? `${field.label || "This field"} is required.`
                    : `Fill in ${field.label || "this field"}.`;
    }
    errors.value = found;
    const first = props.fields.find((field) => found[field.id]);
    if (first) {
        (form.value?.$el as HTMLFormElement | undefined)
            ?.querySelector<HTMLElement>(
                `[data-field="${first.id}"] :is(input:not([type=hidden]), textarea, button, [role=radio], [role=checkbox], [role=switch])`,
            )
            ?.focus();
        return;
    }
    pending.value = true;
    const fields = props.fields;
    await submitForm(Object.fromEntries(fields.map((field) => [nameOf(field.label, field.id), valueOf(field)])));
    pending.value = false;
    toasts.add({
        title: "Response sent",
        description: `${FORM_TITLE}: ${fields.length} field${fields.length === 1 ? "" : "s"} submitted.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Form ref="form" novalidate :aria-labelledby="`${baseId}-title`" class="mx-auto w-full max-w-md" @submit="submit">
        <Text.Heading :id="`${baseId}-title`" as="h2">{{ FORM_TITLE }}</Text.Heading>
        <p v-if="props.fields.length === 0" class="text-sm text-palette-accent/85">Add fields on the Build tab to see them here.</p>
        <div v-for="field in props.fields" :key="field.id" :data-field="field.id">
            <div v-if="field.kind === 'checkbox' || field.kind === 'switch'" class="flex flex-col gap-1.5">
                <Field.ChoiceRoot :invalid="Boolean(errors[field.id])">
                    <Checkbox.Root
                        v-if="field.kind === 'checkbox'"
                        :aria-required="requiredOf(field)"
                        :id="idOf(field)"
                        :checked="valueOf(field) === true"
                        :aria-describedby="errors[field.id] ? `${idOf(field)}-error` : undefined"
                        @update:checked="(checked: boolean) => set(field.id, checked)"
                    >
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Switch.Root
                        v-else
                        :aria-required="requiredOf(field)"
                        :id="idOf(field)"
                        :checked="valueOf(field) === true"
                        :aria-describedby="errors[field.id] ? `${idOf(field)}-error` : undefined"
                        @update:checked="(checked: boolean) => set(field.id, checked)"
                    >
                        <Switch.Thumb />
                    </Switch.Root>
                    <Field.Label :for="idOf(field)">{{ shownOf(field) }}</Field.Label>
                </Field.ChoiceRoot>
                <Text.Error v-if="errors[field.id]" :id="`${idOf(field)}-error`">{{ errors[field.id] }}</Text.Error>
            </div>
            <Field.Root v-else-if="field.kind === 'radios'" :invalid="Boolean(errors[field.id])">
                <Field.Label :id="`${idOf(field)}-label`">{{ shownOf(field) }}</Field.Label>
                <RadioGroup
                    :aria-required="requiredOf(field)"
                    :aria-labelledby="`${idOf(field)}-label`"
                    :value="textOf(field) || null"
                    @update:value="(next: unknown) => set(field.id, String(next))"
                >
                    <Field.ChoiceRoot v-for="(option, index) in optionsOf(field)" :key="option">
                        <Radio.Root :value="option" :id="`${idOf(field)}-${index}`">
                            <Radio.Indicator />
                        </Radio.Root>
                        <Field.Label :for="`${idOf(field)}-${index}`">{{ option }}</Field.Label>
                    </Field.ChoiceRoot>
                </RadioGroup>
                <Field.Error v-if="errors[field.id]" match>{{ errors[field.id] }}</Field.Error>
            </Field.Root>
            <Field.Root v-else-if="field.kind === 'dropdown'" :invalid="Boolean(errors[field.id])">
                <Field.Label>{{ shownOf(field) }}</Field.Label>
                <Select.Root
                    :value="textOf(field) || null"
                    @update:value="(next: unknown) => set(field.id, next ? String(next) : '')"
                >
                    <Select.Trigger :aria-required="requiredOf(field)">
                        <Select.Value placeholder="Select an option" />
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Item v-for="option in optionsOf(field)" :key="option" :value="option">{{ option }}</Select.Item>
                    </Select.Content>
                </Select.Root>
                <Field.Error v-if="errors[field.id]" match>{{ errors[field.id] }}</Field.Error>
            </Field.Root>
            <Field.Root v-else-if="field.kind === 'date'" :invalid="Boolean(errors[field.id])">
                <Field.Label :id="`${idOf(field)}-label`">{{ shownOf(field) }}</Field.Label>
                <DatePicker.Template.Simple
                    :id="idOf(field)"
                    :aria-labelledby="`${idOf(field)}-label ${idOf(field)}`"
                    :value="dateOf(field)"
                    @update:value="(next: PlainDate | null) => set(field.id, next)"
                />
                <Field.Error v-if="errors[field.id]" match>{{ errors[field.id] }}</Field.Error>
            </Field.Root>
            <Field.Root v-else :invalid="Boolean(errors[field.id])">
                <Field.Label>{{ shownOf(field) }}</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Textarea
                            v-if="field.kind === 'longText'"
                            :aria-required="requiredOf(field)"
                            :rows="3"
                            :value="textOf(field)"
                            :placeholder="field.placeholder || undefined"
                            @update:value="(value: string) => set(field.id, value)"
                        />
                        <Input
                            v-else
                            :aria-required="requiredOf(field)"
                            :type="field.kind === 'email' ? 'email' : 'text'"
                            :value="textOf(field)"
                            :placeholder="field.placeholder || undefined"
                            @update:value="(value: string) => set(field.id, value)"
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Error v-if="errors[field.id]" match>{{ errors[field.id] }}</Field.Error>
            </Field.Root>
        </div>
        <Clickable.Button type="submit" class="palette-neutral self-start" :disabled="pending || props.fields.length === 0">
            <Spinner v-if="pending" aria-hidden />{{ pending ? "Sending…" : "Submit" }}</Clickable.Button
        >
    </Form>
</template>
