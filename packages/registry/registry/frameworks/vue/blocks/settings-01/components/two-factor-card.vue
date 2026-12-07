<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { type ComponentPublicInstance, ref, useId, useTemplateRef } from "vue";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { CODE_LENGTH, enableTwoFactor, SETUP_KEY } from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Clipboard } from "#/ui/clipboard";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { OTPField } from "#/ui/otp-field";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

type Stage = "off" | "setup" | "on";

// Two-factor authentication in three states: off with Enable; the setup
// step, the key for an authenticator app (a Clipboard: read-only, with a
// copy button) and the six-digit code it shows
// (an OTP field, checked on Verify or once whole), with Cancel; and on,
// with Disable. Each move puts the focus on what replaced the button.
const toasts = Toast.useToastManager<ToastData>();
const id = useId();
// The OTP field's slots, found in the card's content: its Root renders a
// fragment (the row and its hidden input), with no element to hold a ref.
const content = useTemplateRef<ComponentPublicInstance>("content");
const toggle = useTemplateRef<ComponentPublicInstance>("toggle");
const stage = ref<Stage>("off");
const code = ref("");
const error = ref<string>();
const pending = ref(false);

const element = (part: ComponentPublicInstance | null) => part?.$el as HTMLElement | undefined;
const slots = () =>
    element(content.value)?.querySelectorAll<HTMLInputElement>('input[aria-label^="Digit "]') ?? [];

const focusToggle = () => requestAnimationFrame(() => element(toggle.value)?.focus());

const start = () => {
    code.value = "";
    error.value = undefined;
    stage.value = "setup";
    requestAnimationFrame(() => slots()[0]?.focus());
};

async function verify(value: string) {
    if (pending.value) return;
    if (value.length < CODE_LENGTH) {
        error.value = `Enter all ${CODE_LENGTH} digits of the code.`;
        slots()[value.length]?.focus();
        return;
    }
    pending.value = true;
    await enableTwoFactor(value);
    pending.value = false;
    stage.value = "on";
    focusToggle();
    toasts.add({
        title: "Two-factor authentication on",
        description: "Sign-ins now ask for a code from your app.",
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}

function submit(event: Event) {
    event.preventDefault();
    verify(code.value);
}

function cancel() {
    stage.value = "off";
    focusToggle();
}

function flip() {
    if (stage.value === "off") return start();
    stage.value = "off";
    toasts.add({
        title: "Two-factor authentication off",
        description: "Sign-ins ask for your password only.",
        data: { icon: CircleCheckIcon },
    });
}
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title :id="`${id}-title`">Two-factor authentication</Card.Title>
            <Card.Description>A code from an authenticator app at every sign-in.</Card.Description>
            <Card.Action>
                <Badge variant="soft" :class="stage === 'on' ? 'palette-green' : undefined">{{
                    stage === "on" ? "On" : "Off"
                }}</Badge>
            </Card.Action>
        </Card.Header>
        <Form v-if="stage === 'setup'" novalidate :aria-labelledby="`${id}-title`" class="contents" @submit="submit">
            <Card.Content ref="content" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <Text.Label :for="`${id}-key`">Add this key to your authenticator app</Text.Label>
                    <Clipboard.Template.Simple :id="`${id}-key`" :value="SETUP_KEY" announcement="Key copied" />
                </div>
                <Field.Root :invalid="Boolean(error)">
                    <Field.Label>Code from the app</Field.Label>
                    <OTPField.Root
                        :length="CODE_LENGTH"
                        name="code"
                        :value="code"
                        :disabled="pending"
                        @update:value="
                            (value: string) => {
                                code = value;
                                error = undefined;
                            }
                        "
                        @value-complete="verify"
                    >
                        <OTPField.Input
                            v-for="slot in SLOTS"
                            :key="slot"
                            :aria-label="`Digit ${slot + 1} of ${CODE_LENGTH}`"
                        />
                    </OTPField.Root>
                    <Field.Error v-if="error" match>{{ error }}</Field.Error>
                </Field.Root>
            </Card.Content>
            <Card.Footer class="flex-wrap justify-end">
                <Clickable.Button variant="outline" :disabled="pending" @click="cancel">Cancel</Clickable.Button>
                <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                    <Spinner v-if="pending" aria-hidden />{{ pending ? "Verifying…" : "Verify and enable" }}
                </Clickable.Button>
            </Card.Footer>
        </Form>
        <Card.Footer v-else class="justify-end">
            <Clickable.Button
                ref="toggle"
                :variant="stage === 'on' ? 'outline' : undefined"
                :class="stage === 'on' ? undefined : 'palette-neutral'"
                @click="flip"
                >{{ stage === "on" ? "Disable" : "Enable" }}</Clickable.Button
            >
        </Card.Footer>
    </Card.Root>
</template>
