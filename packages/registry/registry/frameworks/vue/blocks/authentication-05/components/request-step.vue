<script setup lang="ts">
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import StepTitle from "#/blocks/authentication-05/components/step-title.vue";
import { requestReset, validateEmail } from "#/blocks/authentication-05/data";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { Spinner } from "#/ui/spinner";

// Step one: the email to send the reset link to. Checked on submit; a valid
// one waits on `requestReset` and emits `sent` with the address (React's
// `onSent`).
const props = defineProps<{ focus: boolean }>();
const emit = defineEmits<{ sent: [email: string] }>();
const titleId = useId();
const emailId = useId();
const email = ref("");
const error = ref<string>();
const pending = ref(false);

async function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = email.value.trim();
    const found = validateEmail(value);
    error.value = found;
    if (found) {
        document.getElementById(emailId)?.focus();
        return;
    }
    pending.value = true;
    await requestReset(value);
    pending.value = false;
    emit("sent", value);
}

function input(value: string) {
    email.value = value;
    error.value = undefined;
}
</script>

<template>
    <Card.Header>
        <StepTitle :id="titleId" :focus="props.focus">Forgot your password?</StepTitle>
        <Card.Description>Enter your email and we will send you a link to reset it.</Card.Description>
    </Card.Header>
    <Card.Content>
        <Form novalidate :aria-labelledby="titleId" @submit="submit">
            <Field.Root :invalid="Boolean(error)">
                <Field.Label>Email</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            :id="emailId"
                            type="email"
                            name="email"
                            autocomplete="email"
                            placeholder="you@example.com"
                            :value="email"
                            @update:value="input"
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Error v-if="error" match>{{ error }}</Field.Error>
            </Field.Root>
            <Clickable.Button type="submit" class="palette-neutral w-full" :disabled="pending">
                <Spinner v-if="pending" aria-hidden />{{ pending ? "Sending…" : "Send reset link" }}</Clickable.Button>
        </Form>
    </Card.Content>
    <Card.Footer class="justify-center text-sm">
        <Link href="#sign-in">Back to sign in</Link>
    </Card.Footer>
</template>
