<script setup lang="ts">
import { Clickable } from "#/atoms/clickable";
import { AlertDialog } from "#/ui/alert-dialog";

// The delete confirmation: the task's name, what goes with it (its links),
// Cancel and Delete. Controlled: the details drawer's Delete opens it. The
// focus goes to the block's title once the task is gone.
const props = defineProps<{
    open: boolean;
    name: string;
    /** the element focused once the dialog closes */
    finalFocus: () => HTMLElement | null | undefined;
}>();

const emit = defineEmits<{
    openChange: [open: boolean];
    confirm: [];
}>();
</script>

<template>
    <AlertDialog.Root :open="props.open" @update:open="(open: boolean) => emit('openChange', open)">
        <AlertDialog.Portal>
            <AlertDialog.Backdrop />
            <AlertDialog.Content :final-focus="props.finalFocus">
                <AlertDialog.Header>
                    <AlertDialog.Title>Delete {{ props.name }}?</AlertDialog.Title>
                    <AlertDialog.Description
                        >The task and its links leave the roadmap. This cannot be undone.</AlertDialog.Description
                    >
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Close variant="outline" size="md">Cancel</AlertDialog.Close>
                    <Clickable.Button class="palette-danger" @click="emit('confirm')">Delete task</Clickable.Button>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Portal>
    </AlertDialog.Root>
</template>
