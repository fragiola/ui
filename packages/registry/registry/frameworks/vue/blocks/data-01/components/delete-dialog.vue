<script setup lang="ts">
import { computed, ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import type { User } from "#/blocks/data-01/data";
import { AlertDialog } from "#/ui/alert-dialog";
import { Spinner } from "#/ui/spinner";

// The delete confirmation: who is removed (one name, or how many), Cancel
// and Delete. `@confirm` runs the removal (a declared `onConfirm` prop, so
// the dialog awaits it, as React's); the dialog closes when it is done. Controlled: a row's Delete and the bulk bar's
// open it with their users.
const props = defineProps<{
    open: boolean;
    users: readonly User[];
    /** `@confirm`: a prop, so the dialog waits on it */
    onConfirm: () => Promise<void>;
    /** where the focus goes on close, when the opener is gone */
    finalFocus?: HTMLElement | null | undefined;
}>();
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const pending = ref(false);
const one = computed(() =>
    props.users.length === 1 ? props.users[0] : undefined,
);

async function run() {
    pending.value = true;
    try {
        await props.onConfirm();
    } finally {
        pending.value = false;
    }
}
</script>

<template>
    <AlertDialog.Root :open="props.open" @update:open="(open: boolean) => emit('update:open', open)">
        <AlertDialog.Portal>
            <AlertDialog.Backdrop />
            <AlertDialog.Content :final-focus="props.finalFocus">
                <AlertDialog.Header>
                    <AlertDialog.Title>{{ one ? `Delete ${one.name}?` : `Delete ${props.users.length} users?` }}</AlertDialog.Title>
                    <AlertDialog.Description>{{
                        one
                            ? `${one.email} loses access to the workspace at once. This cannot be undone.`
                            : "They lose access to the workspace at once. This cannot be undone."
                    }}</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Close variant="outline" size="md">Cancel</AlertDialog.Close>
                    <Clickable.Button class="palette-danger" :disabled="pending" @click="run">
                        <Spinner v-if="pending" aria-hidden />
                        {{ pending ? "Deleting…" : "Delete" }}
                    </Clickable.Button>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Portal>
    </AlertDialog.Root>
</template>
