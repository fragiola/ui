<script setup lang="ts">
import { ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { validateEmail } from "#/blocks/authentication-04/data";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";

// A wrong address is fixed where the code is asked for: a dialog with the
// email field, checked on save. Saving emits `change` with the new address
// (React's `onChange`) and closes; the dialog gives the focus back to its
// trigger.
const props = defineProps<{ email: string }>();
const emit = defineEmits<{ change: [email: string] }>();
const open = ref(false);
const value = ref(props.email);
const error = ref<string>();

function save(event: SubmitEvent) {
    event.preventDefault();
    const next = value.value.trim();
    const found = validateEmail(next);
    error.value = found;
    if (found) {
        (event.currentTarget as HTMLFormElement).querySelector("input")?.focus();
        return;
    }
    emit("change", next);
    open.value = false;
}

function openChange(next: boolean) {
    open.value = next;
    if (next) {
        value.value = props.email;
        error.value = undefined;
    }
}

function input(next: string) {
    value.value = next;
    error.value = undefined;
}
</script>

<template>
    <Dialog.Root :open="open" @open-change="openChange">
        <Dialog.Trigger :as="Clickable.Button" variant="outline" size="sm">Change email</Dialog.Trigger>
        <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Content>
                <Form novalidate class="contents" @submit="save">
                    <Dialog.Header>
                        <Dialog.Title>Change email</Dialog.Title>
                        <Dialog.Description>We will send a new code to this address.</Dialog.Description>
                    </Dialog.Header>
                    <Dialog.Body>
                        <Field.Root :invalid="Boolean(error)">
                            <Field.Label>Email</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Input
                                        type="email"
                                        name="email"
                                        autocomplete="email"
                                        :value="value"
                                        @update:value="input"
                                    />
                                </Field.Body>
                            </Field.Row>
                            <Field.Error v-if="error" match>{{ error }}</Field.Error>
                        </Field.Root>
                    </Dialog.Body>
                    <Dialog.Footer>
                        <Dialog.Close variant="outline" size="md">Cancel</Dialog.Close>
                        <Clickable.Button type="submit" class="palette-neutral">Send code</Clickable.Button>
                    </Dialog.Footer>
                </Form>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>
</template>
