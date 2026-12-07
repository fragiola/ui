<script setup lang="ts">
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import PasswordRules from "#/blocks/authentication-03/components/password-rules.vue";
import ProviderButtons from "#/blocks/authentication-03/components/provider-buttons.vue";
import {
    createAccount,
    type SignUpErrors,
    type SignUpValues,
    validateSignUp,
} from "#/blocks/authentication-03/data";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const ORDER: (keyof SignUpValues)[] = ["name", "email", "password", "terms"];

// The form: name, email, a password whose rules are checked as it is typed,
// the terms, then the other ways in. On submit it checks every field (in
// its own words: novalidate), shows each error under its field and moves
// the focus to the first one; a valid submit waits on `createAccount` and
// emits `created` with the address (React's `onCreated`).
const props = defineProps<{ labelledBy: string }>();
const emit = defineEmits<{ created: [email: string] }>();

const toasts = Toast.useToastManager<ToastData>();
const ids = {
    name: useId(),
    email: useId(),
    password: useId(),
    terms: useId(),
};
const rulesId = useId();
const passwordErrorId = useId();
const termsErrorId = useId();
const values = ref<SignUpValues>({
    name: "",
    email: "",
    password: "",
    terms: false,
});
const errors = ref<SignUpErrors>({});
const pending = ref(false);

function change<K extends keyof SignUpValues>(key: K, value: SignUpValues[K]) {
    values.value = { ...values.value, [key]: value };
    errors.value = { ...errors.value, [key]: undefined };
}

async function submit(event: SubmitEvent) {
    event.preventDefault();
    const found = validateSignUp(values.value);
    errors.value = found;
    const first = ORDER.find((key) => found[key]);
    if (first) {
        document.getElementById(ids[first])?.focus();
        return;
    }
    pending.value = true;
    await createAccount(values.value);
    pending.value = false;
    emit("created", values.value.email.trim());
}

function select(label: string) {
    toasts.add({
        title: label,
        description: "Your app hands over to the provider here.",
    });
}
</script>

<template>
    <div class="flex flex-col gap-6">
        <Form novalidate :aria-labelledby="props.labelledBy" @submit="submit">
            <Field.Root :invalid="Boolean(errors.name)">
                <Field.Label>Name</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            :id="ids.name"
                            name="name"
                            autocomplete="name"
                            :value="values.name"
                            @update:value="(value: string) => change('name', value)"
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Error v-if="errors.name" match>{{ errors.name }}</Field.Error>
            </Field.Root>
            <Field.Root :invalid="Boolean(errors.email)">
                <Field.Label>Email</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            :id="ids.email"
                            type="email"
                            name="email"
                            autocomplete="email"
                            placeholder="you@example.com"
                            :value="values.email"
                            @update:value="(value: string) => change('email', value)"
                        />
                    </Field.Body>
                </Field.Row>
                <Field.Error v-if="errors.email" match>{{ errors.email }}</Field.Error>
            </Field.Root>
            <Field.Root :invalid="Boolean(errors.password)">
                <Field.Label :for="ids.password">Password</Field.Label>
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
                            :aria-describedby="errors.password ? `${rulesId} ${passwordErrorId}` : rulesId"
                        />
                        <PasswordInput.VisibilityTrigger aria-label="Show password" />
                    </PasswordInput.Root>
                </Field.Row>
                <PasswordRules :id="rulesId" :password="values.password" />
                <Field.Error v-if="errors.password" :id="passwordErrorId" match>{{ errors.password }}</Field.Error>
            </Field.Root>
            <div class="flex flex-col gap-1.5">
                <Field.ChoiceRoot :invalid="Boolean(errors.terms)">
                    <Checkbox.Root
                        :id="ids.terms"
                        name="terms"
                        :checked="values.terms"
                        :aria-describedby="errors.terms ? termsErrorId : undefined"
                        @checked-change="(checked: boolean) => change('terms', checked)"
                    >
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <div class="flex flex-col gap-1">
                        <Field.Label :for="ids.terms">I accept the terms of service</Field.Label>
                        <Link href="#terms" class="w-fit text-sm">Read the terms</Link>
                    </div>
                </Field.ChoiceRoot>
                <Text.Error v-if="errors.terms" :id="termsErrorId">{{ errors.terms }}</Text.Error>
            </div>
            <Clickable.Button type="submit" class="palette-neutral w-full" :disabled="pending">
                <Spinner v-if="pending" aria-hidden />
                {{ pending ? "Creating account…" : "Create account" }}
            </Clickable.Button>
        </Form>
        <ProviderButtons @select="select" />
    </div>
</template>
