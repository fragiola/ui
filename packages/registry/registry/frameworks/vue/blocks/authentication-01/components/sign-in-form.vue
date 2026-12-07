<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import ProviderButtons from "#/blocks/authentication-01/components/provider-buttons.vue";
import {
    type SignInErrors,
    type SignInValues,
    signIn,
    validateSignIn,
} from "#/blocks/authentication-01/data";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// The form: email, password with its visibility toggle and the forgot link,
// remember me, then the other ways in. The form checks itself on submit
// (novalidate: the messages are the form's own, in its words), shows each
// error under its field (an invalid Field turns red by inheritance) and
// moves the focus to the first one. A valid submit waits on `signIn` and
// ends in a toast.
const props = defineProps<{ labelledBy: string }>();

const toasts = Toast.useToastManager<ToastData>();
const emailId = useId();
const passwordId = useId();
const passwordErrorId = useId();
const rememberId = useId();
const values = ref<SignInValues>({ email: "", password: "" });
const errors = ref<SignInErrors>({});
const pending = ref(false);

function change(key: keyof SignInValues, value: string) {
    values.value = { ...values.value, [key]: value };
    errors.value = { ...errors.value, [key]: undefined };
}

async function submit(event: SubmitEvent) {
    event.preventDefault();
    const found = validateSignIn({
        ...values.value,
        email: values.value.email.trim(),
    });
    errors.value = found;
    if (found.email || found.password) {
        document.getElementById(found.email ? emailId : passwordId)?.focus();
        return;
    }
    pending.value = true;
    await signIn(values.value);
    pending.value = false;
    toasts.add({
        title: "Signed in",
        description: `Welcome back, ${values.value.email.trim()}.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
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
            <Field.Root :invalid="Boolean(errors.email)">
                <Field.Label>Email</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input
                            :id="emailId"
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
                <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <Field.Label :for="passwordId">Password</Field.Label>
                    <Link href="#reset-password" class="text-sm">Forgot password?</Link>
                </div>
                <Field.Row>
                    <PasswordInput.Root
                        :id="passwordId"
                        name="password"
                        :value="values.password"
                        @value-change="(value: string) => change('password', value)"
                    >
                        <PasswordInput.Input
                            autocomplete="current-password"
                            :aria-invalid="errors.password ? true : undefined"
                            :aria-describedby="errors.password ? passwordErrorId : undefined"
                        />
                        <PasswordInput.VisibilityTrigger aria-label="Show password" />
                    </PasswordInput.Root>
                </Field.Row>
                <Field.Error v-if="errors.password" :id="passwordErrorId" match>{{ errors.password }}</Field.Error>
            </Field.Root>
            <Field.ChoiceRoot>
                <Checkbox.Root :id="rememberId" name="remember">
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <Field.Label :for="rememberId">Remember me for 30 days</Field.Label>
            </Field.ChoiceRoot>
            <Clickable.Button type="submit" class="palette-neutral w-full" :disabled="pending">
                <Spinner v-if="pending" aria-hidden />
                {{ pending ? "Signing in…" : "Sign in" }}
            </Clickable.Button>
        </Form>
        <ProviderButtons @select="select" />
    </div>
</template>
