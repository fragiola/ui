<script setup lang="ts">
import { type ComponentPublicInstance, onBeforeUnmount, ref, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { CODE_LENGTH, verifyCode } from "#/blocks/authentication-04/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { OTPField } from "#/ui/otp-field";
import { Spinner } from "#/ui/spinner";

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);
const HALF = Math.ceil(CODE_LENGTH / 2);

// The code: six digit slots in two groups. Typing moves to the next slot
// and a pasted code fills them all; the form submits itself when the code
// is whole, and the button submits it too (with a message when a digit is
// missing). A valid code waits on `verifyCode` and emits `verified`
// (React's `onVerified`). Remount it (a new `key`) to clear the code.
const props = defineProps<{ labelledBy: string }>();
const emit = defineEmits<{ verified: [] }>();

// React's ref is on OTPField.Root; Vue's Root renders a fragment (the
// group, then its hidden input), so the ref is on the Field: its first
// inputs are the slots, in order.
const field = useTemplateRef<ComponentPublicInstance>("field");
// A request that answers after the form is gone (the address changed
// meanwhile) is ignored: that code was for the old address.
let mounted = true;
onBeforeUnmount(() => {
    mounted = false;
});
const code = ref("");
const error = ref<string>();
const pending = ref(false);

async function verify(value: string) {
    if (pending.value) return;
    if (value.length < CODE_LENGTH) {
        error.value = `Enter all ${CODE_LENGTH} digits of the code.`;
        (field.value?.$el as HTMLElement | undefined)
            ?.querySelectorAll("input")
            [value.length]?.focus();
        return;
    }
    pending.value = true;
    await verifyCode(value);
    if (!mounted) return;
    pending.value = false;
    emit("verified");
}

function submit(event: SubmitEvent) {
    event.preventDefault();
    verify(code.value);
}

function change(value: string) {
    code.value = value;
    error.value = undefined;
}
</script>

<template>
    <Form novalidate :aria-labelledby="props.labelledBy" @submit="submit">
        <Field.Root ref="field" :invalid="Boolean(error)" class="items-center">
            <Field.Label>Verification code</Field.Label>
            <OTPField.Root
                :length="CODE_LENGTH"
                name="code"
                :value="code"
                :disabled="pending"
                @value-change="change"
                @value-complete="verify"
            >
                <template v-for="slot in SLOTS" :key="slot">
                    <OTPField.Separator v-if="slot === HALF" />
                    <OTPField.Input :aria-label="`Digit ${slot + 1} of ${CODE_LENGTH}`" />
                </template>
            </OTPField.Root>
            <Field.Error v-if="error" match class="text-center">{{ error }}</Field.Error>
        </Field.Root>
        <Clickable.Button type="submit" class="palette-neutral w-full" :disabled="pending">
            <Spinner v-if="pending" aria-hidden />{{ pending ? "Verifying…" : "Verify email" }}</Clickable.Button>
    </Form>
</template>
