<script setup lang="ts">
import { ref } from "vue";
import { Clickable } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { Field } from "#/components/ui/field";
import { Form } from "#/components/ui/form";

type Errors = Record<string, string | string[]>;

// Pretend server: the username is taken, whatever is typed.
async function createAccount(data: FormData): Promise<Errors> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return data.get("username") ? { username: "This username is taken." } : {};
}

// A sign-up form in the default look. The browser checks the email
// (`required`, `type="email"`) and the Field shows its own error; the
// server's answer goes to the Form's `errors`, keyed by each Field's
// `name`, and the Field shows it until its value changes. An invalid Field
// turns red by inheritance (`palette-danger`), nothing else: the box, the
// text and Field.Error.
const errors = ref<Errors>({});
const pending = ref(false);

async function submit(event: SubmitEvent) {
    event.preventDefault();
    pending.value = true;
    errors.value = await createAccount(new FormData(event.currentTarget as HTMLFormElement));
    pending.value = false;
}
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Form class="max-w-sm" :errors="errors" @submit="submit">
            <Field.Root name="email">
                <Field.Label>Email</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input type="email" required default-value="ada@example.com" />
                    </Field.Body>
                </Field.Row>
                <Field.Error />
            </Field.Root>
            <Field.Root name="username">
                <Field.Label>Username</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input required default-value="ada" />
                    </Field.Body>
                </Field.Row>
                <Field.Description>Shown on your profile.</Field.Description>
                <Field.Error />
            </Field.Root>
            <Clickable.Button type="submit" class="palette-neutral self-start" :disabled="pending">
                {{ pending ? "Creating…" : "Create account" }}
            </Clickable.Button>
        </Form>
    </div>
</template>
