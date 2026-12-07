<script setup lang="ts">
import { MailCheckIcon } from "@lucide/vue";
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import StepTitle from "#/blocks/authentication-05/components/step-title.vue";
import {
    type NewPasswordErrors,
    PASSWORD_HINT,
    resetPassword,
    validateNewPassword,
} from "#/blocks/authentication-05/data";
import { Alert } from "#/ui/alert";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";

// Step two, what the emailed link opens: the new password and the same
// again. Checked on submit (the rule, then the match); a valid pair waits
// on `resetPassword` and emits `done` (React's `onDone`). `back` (React's
// `onBack`) sends another link.
const props = defineProps<{ email: string }>();
const emit = defineEmits<{ back: []; done: [] }>();
const titleId = useId();
const ids = { password: useId(), confirm: useId() };
const hintId = useId();
const errorIds = { password: useId(), confirm: useId() };
const values = ref({ password: "", confirm: "" });
const errors = ref<NewPasswordErrors>({});
const pending = ref(false);

function change(key: keyof NewPasswordErrors, value: string) {
    values.value = { ...values.value, [key]: value };
    errors.value = { ...errors.value, [key]: undefined };
}

async function submit(event: SubmitEvent) {
    event.preventDefault();
    const found = validateNewPassword(values.value.password, values.value.confirm);
    errors.value = found;
    if (found.password || found.confirm) {
        document.getElementById(found.password ? ids.password : ids.confirm)?.focus();
        return;
    }
    pending.value = true;
    await resetPassword(values.value.password);
    pending.value = false;
    emit("done");
}

const described = (key: keyof NewPasswordErrors, extra?: string) =>
    [extra, errors.value[key] ? errorIds[key] : undefined].filter(Boolean).join(" ") || undefined;
</script>

<template>
    <Card.Header>
        <StepTitle :id="titleId" focus>Set a new password</StepTitle>
        <Card.Description>Choose a password you have not used here before.</Card.Description>
    </Card.Header>
    <Card.Content class="flex flex-col gap-6">
        <Alert.Root>
            <Alert.Icon class="palette-green">
                <MailCheckIcon />
            </Alert.Icon>
            <Alert.Title>Reset link sent</Alert.Title>
            <Alert.Description>We sent it to {{ props.email }}. In your app, this step opens from that link.</Alert.Description>
        </Alert.Root>
        <Form novalidate :aria-labelledby="titleId" @submit="submit">
            <Field.Root :invalid="Boolean(errors.password)">
                <Field.Label :for="ids.password">New password</Field.Label>
                <Field.Row>
                    <PasswordInput.Root
                        :id="ids.password"
                        name="password"
                        :value="values.password"
                        @value-change="(value: string) => change('password', value)"
                    >
                        <PasswordInput.Input
                            autocomplete="new-password"
                            :aria-invalid="errors.password ? true : undefined"
                            :aria-describedby="described('password', errors.password ? undefined : hintId)"
                        />
                        <PasswordInput.VisibilityTrigger aria-label="Show password" />
                    </PasswordInput.Root>
                </Field.Row>
                <Field.Error v-if="errors.password" :id="errorIds.password" match>{{ errors.password }}</Field.Error>
                <Field.Description v-else :id="hintId">{{ PASSWORD_HINT }}</Field.Description>
            </Field.Root>
            <Field.Root :invalid="Boolean(errors.confirm)">
                <Field.Label :for="ids.confirm">Confirm password</Field.Label>
                <Field.Row>
                    <PasswordInput.Root
                        :id="ids.confirm"
                        name="confirm"
                        :value="values.confirm"
                        @value-change="(value: string) => change('confirm', value)"
                    >
                        <PasswordInput.Input
                            autocomplete="new-password"
                            :aria-invalid="errors.confirm ? true : undefined"
                            :aria-describedby="described('confirm')"
                        />
                        <PasswordInput.VisibilityTrigger aria-label="Show password" />
                    </PasswordInput.Root>
                </Field.Row>
                <Field.Error v-if="errors.confirm" :id="errorIds.confirm" match>{{ errors.confirm }}</Field.Error>
            </Field.Root>
            <Clickable.Button type="submit" class="palette-neutral w-full" :disabled="pending">
                <Spinner v-if="pending" aria-hidden />{{ pending ? "Saving…" : "Reset password" }}</Clickable.Button>
        </Form>
    </Card.Content>
    <Card.Footer class="justify-center">
        <Clickable.Button variant="ghost" size="sm" :disabled="pending" @click="emit('back')">Use another email</Clickable.Button>
    </Card.Footer>
</template>
