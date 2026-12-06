<script setup lang="ts">
import { Clickable } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { Field } from "#/components/ui/field";
import { PasswordInput } from "#/components/ui/password-input";

// A sign-in form in the default look. The password's trigger shows and
// hides it; its name, "Show password", is the example's (a toggle button
// keeps one name, its pressed state says the rest). The control is only
// its middle: PasswordInput.Root sits in the field's row. The label points
// at the input's `id`. Then the disabled state.
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <form class="flex max-w-sm flex-col gap-4" @submit.prevent>
            <Field.Root>
                <Field.Label>Email</Field.Label>
                <Field.Row>
                    <Field.Body>
                        <Input type="email" default-value="ada@example.com" />
                    </Field.Body>
                </Field.Row>
            </Field.Root>
            <Field.Root>
                <Field.Label for="sign-in-password">Password</Field.Label>
                <Field.Row>
                    <PasswordInput.Root id="sign-in-password" name="password" default-value="correct horse">
                        <PasswordInput.Input autocomplete="current-password" />
                        <PasswordInput.VisibilityTrigger aria-label="Show password" />
                    </PasswordInput.Root>
                </Field.Row>
                <Field.Description>At least 12 characters.</Field.Description>
            </Field.Root>
            <Clickable.Button type="submit" class="palette-neutral self-start">Sign in</Clickable.Button>
        </form>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <Field.Row class="max-w-sm opacity-50">
                <PasswordInput.Root default-value="locked" disabled>
                    <PasswordInput.Input aria-label="Password, disabled" />
                    <PasswordInput.VisibilityTrigger aria-label="Show password" />
                </PasswordInput.Root>
            </Field.Row>
        </div>
    </div>
</template>
