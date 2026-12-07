<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { computed, ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import SettingsSection from "#/blocks/settings-01/components/settings-section.vue";
import { DELETE_PHRASE, deleteAccount } from "#/blocks/settings-01/data";
import { AlertDialog } from "#/ui/alert-dialog";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// The danger zone: deleting the account, behind a confirmation that asks
// for a phrase to be typed. Delete is enabled once it matches; it waits on
// `deleteAccount`, closes the dialog and ends in a toast.
const toasts = Toast.useToastManager<ToastData>();
const open = ref(false);
const phrase = ref("");
const pending = ref(false);
const confirmed = computed(() => phrase.value.trim().toLowerCase() === DELETE_PHRASE);

function openChange(next: boolean) {
    open.value = next;
    if (next) phrase.value = "";
}

async function remove() {
    pending.value = true;
    try {
        await deleteAccount();
    } finally {
        pending.value = false;
    }
    open.value = false;
    toasts.add({
        title: "Account scheduled for deletion",
        description: "It is removed in 30 days; sign in to cancel.",
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <SettingsSection id="danger" title="Danger zone" description="Changes here cannot be undone.">
        <Card.Root>
            <Card.Header>
                <Card.Title>Delete account</Card.Title>
                <Card.Description
                    >Removes your profile, your documents and your access to every workspace.</Card.Description
                >
            </Card.Header>
            <Card.Footer>
                <AlertDialog.Root :open="open" @update:open="openChange">
                    <AlertDialog.Trigger :as="Clickable.Button" class="palette-danger">Delete account</AlertDialog.Trigger>
                    <AlertDialog.Portal>
                        <AlertDialog.Backdrop />
                        <AlertDialog.Content>
                            <AlertDialog.Header>
                                <AlertDialog.Title>Delete your account?</AlertDialog.Title>
                                <AlertDialog.Description
                                    >Type “{{ DELETE_PHRASE }}” to confirm. This cannot be
                                    undone.</AlertDialog.Description
                                >
                            </AlertDialog.Header>
                            <Field.Root>
                                <Field.Label>Confirmation</Field.Label>
                                <Field.Row>
                                    <Field.Body>
                                        <Input v-model:value="phrase" autocomplete="off" :placeholder="DELETE_PHRASE" />
                                    </Field.Body>
                                </Field.Row>
                            </Field.Root>
                            <AlertDialog.Footer>
                                <AlertDialog.Close variant="outline" size="md">Cancel</AlertDialog.Close>
                                <Clickable.Button class="palette-danger" :disabled="!confirmed || pending" @click="remove">
                                    <Spinner v-if="pending" aria-hidden />{{ pending ? "Deleting…" : "Delete account" }}
                                </Clickable.Button>
                            </AlertDialog.Footer>
                        </AlertDialog.Content>
                    </AlertDialog.Portal>
                </AlertDialog.Root>
            </Card.Footer>
        </Card.Root>
    </SettingsSection>
</template>
