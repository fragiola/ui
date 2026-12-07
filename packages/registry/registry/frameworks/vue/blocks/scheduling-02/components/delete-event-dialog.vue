<script lang="ts">
/** What a deletion removes: the one occurrence, or the whole event. */
export type DeleteScope = "this" | "all";
</script>

<script setup lang="ts">
import { Clickable } from "#/atoms/clickable";
import { AlertDialog } from "#/ui/alert-dialog";

// The delete confirmation: the event's title, Cancel and Delete. A
// recurring event offers both scopes: this occurrence alone, or every one.
// Controlled (`v-model:open`): the event dialog's Delete opens it.
const props = defineProps<{
    open: boolean;
    title: string;
    recurring: boolean;
    /** where the focus goes on close: what opened it is gone */
    finalFocus?: (() => HTMLElement | null) | undefined;
}>();

const emit = defineEmits<{
    "update:open": [open: boolean];
    confirm: [scope: DeleteScope];
}>();
</script>

<template>
    <AlertDialog.Root :open="props.open" @update:open="(open: boolean) => emit('update:open', open)">
        <AlertDialog.Portal>
            <AlertDialog.Backdrop />
            <AlertDialog.Content :final-focus="props.finalFocus">
                <AlertDialog.Header>
                    <AlertDialog.Title>Delete “{{ props.title }}”?</AlertDialog.Title>
                    <AlertDialog.Description>{{
                        props.recurring
                            ? "This event repeats. Delete this one only, or every event of the series."
                            : "It is removed from the team's calendar for everyone."
                    }}</AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                    <AlertDialog.Close variant="outline" size="md">Cancel</AlertDialog.Close>
                    <Clickable.Button
                        v-if="props.recurring"
                        variant="outline"
                        class="palette-danger"
                        @click="emit('confirm', 'this')"
                        >Delete this event</Clickable.Button
                    >
                    <Clickable.Button class="palette-danger" @click="emit('confirm', 'all')">{{
                        props.recurring ? "Delete all events" : "Delete"
                    }}</Clickable.Button>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Portal>
    </AlertDialog.Root>
</template>
