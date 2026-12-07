<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { changePassword, PASSWORD_HINT, type PasswordDraft, passwordErrors } from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const EMPTY: PasswordDraft = { current: "", next: "", confirm: "" };

const FIELDS = [
    {
        key: "current",
        label: "Current password",
        autoComplete: "current-password",
    },
    { key: "next", label: "New password", autoComplete: "new-password" },
    {
        key: "confirm",
        label: "Confirm new password",
        autoComplete: "new-password",
    },
] as const;

// The password: the current one, a new one with its rules and its
// confirmation. Update checks them, says what is wrong under each field and
// moves the focus to the first; a valid change waits on `changePassword`,
// clears the fields and ends in a toast.
const toasts = Toast.useToastManager<ToastData>();
const id = useId();
const draft = ref<PasswordDraft>(EMPTY);
const errors = ref<ReturnType<typeof passwordErrors>>({});
const pending = ref(false);

function change(key: keyof PasswordDraft, value: string) {
    draft.value = { ...draft.value, [key]: value };
    const { [key]: _cleared, ...rest } = errors.value;
    errors.value = rest;
}

async function submit(event: Event) {
    event.preventDefault();
    if (pending.value) return;
    const found = passwordErrors(draft.value);
    errors.value = found;
    const first = FIELDS.find(({ key }) => found[key]);
    if (first) {
        document.getElementById(`${id}-${first.key}`)?.focus();
        return;
    }
    pending.value = true;
    await changePassword(draft.value);
    pending.value = false;
    draft.value = EMPTY;
    toasts.add({
        title: "Password changed",
        description: "Use the new one the next time you sign in.",
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title :id="`${id}-title`">Password</Card.Title>
            <Card.Description>Change it whenever you think someone else knows it.</Card.Description>
        </Card.Header>
        <Form novalidate :aria-labelledby="`${id}-title`" class="contents" @submit="submit">
            <Card.Content class="flex flex-col gap-4">
                <Field.Root v-for="field in FIELDS" :key="field.key" :invalid="Boolean(errors[field.key])">
                    <Field.Label :for="`${id}-${field.key}`">{{ field.label }}</Field.Label>
                    <Field.Row>
                        <PasswordInput.Root
                            :id="`${id}-${field.key}`"
                            :name="field.key"
                            :value="draft[field.key]"
                            @update:value="(value: string) => change(field.key, value)"
                        >
                            <PasswordInput.Input
                                :autocomplete="field.autoComplete"
                                :aria-invalid="errors[field.key] ? true : undefined"
                                :aria-describedby="
                                    errors[field.key] || (field.key === 'next' && !errors[field.key])
                                        ? `${id}-${field.key}-note`
                                        : undefined
                                "
                            />
                            <PasswordInput.VisibilityTrigger aria-label="Show password" />
                        </PasswordInput.Root>
                    </Field.Row>
                    <Field.Error v-if="errors[field.key]" :id="`${id}-${field.key}-note`" match>{{
                        errors[field.key]
                    }}</Field.Error>
                    <Field.Description v-else-if="field.key === 'next'" :id="`${id}-${field.key}-note`">{{
                        PASSWORD_HINT
                    }}</Field.Description>
                </Field.Root>
            </Card.Content>
            <Card.Footer class="justify-end">
                <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                    <Spinner v-if="pending" aria-hidden />{{ pending ? "Updating…" : "Update password" }}
                </Clickable.Button>
            </Card.Footer>
        </Form>
    </Card.Root>
</template>
