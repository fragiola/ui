<script setup lang="ts">
import { ref } from "vue";
import { Field } from "#/components/ui/field";
import { OTPField } from "#/components/ui/otp-field";

const SLOTS = [0, 1, 2, 3, 4, 5];

// A sign-in's second step in the default look: six digit slots in two
// groups of three. Typing moves to the next slot, Backspace back, and a
// pasted code fills them all; letters are refused (`validation-type`
// numeric, the default). Each slot is named by its position. When the code
// is whole, `@value-complete` checks it. Then the disabled state.
const status = ref("Enter the 6-digit code we sent.");
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <Field.Root class="w-fit">
            <Field.Label>Verification code</Field.Label>
            <OTPField.Root
                :length="6"
                name="code"
                @value-change="status = 'Enter the 6-digit code we sent.'"
                @value-complete="(code: string) => (status = `Checking ${code}…`)"
            >
                <OTPField.Input v-for="slot in SLOTS.slice(0, 3)" :key="slot" :aria-label="`Digit ${slot + 1} of 6`" />
                <OTPField.Separator />
                <OTPField.Input v-for="slot in SLOTS.slice(3)" :key="slot" :aria-label="`Digit ${slot + 1} of 6`" />
            </OTPField.Root>
            <Field.Description>{{ status }}</Field.Description>
        </Field.Root>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <OTPField.Root :length="4" default-value="2048" disabled>
                <OTPField.Input
                    v-for="slot in SLOTS.slice(0, 4)"
                    :key="slot"
                    :aria-label="`PIN digit ${slot + 1} of 4`"
                />
            </OTPField.Root>
        </div>
    </div>
</template>
