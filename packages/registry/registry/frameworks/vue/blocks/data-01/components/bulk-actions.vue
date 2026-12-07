<script setup lang="ts">
import { PowerIcon, Trash2Icon, XIcon } from "@lucide/vue";
import { Toolbar } from "#/ui/toolbar";

// What the selected rows can do together: suspend them, delete them (the
// confirmation) or clear the selection; the owner is left out of both. Shown only while rows are
// selected; the count is a polite live region, so a screen reader hears
// the selection grow.
const props = defineProps<{
    count: number;
    /** nothing selected can be changed (only the owner) */
    disabled: boolean;
}>();
const emit = defineEmits<{ suspend: []; delete: []; clear: [] }>();
</script>

<template>
    <Toolbar.Root aria-label="Selected users" class="palette-raised w-full flex-wrap">
        <span aria-live="polite" class="px-2 text-sm font-medium tabular-nums">{{ props.count }} selected</span>
        <Toolbar.Separator />
        <Toolbar.Button :disabled="props.disabled" @click="emit('suspend')">
            <PowerIcon />
            Suspend
        </Toolbar.Button>
        <Toolbar.Button class="palette-danger" :disabled="props.disabled" @click="emit('delete')">
            <Trash2Icon />
            Delete
        </Toolbar.Button>
        <Toolbar.Button class="ms-auto" @click="emit('clear')">
            <XIcon />
            Clear selection
        </Toolbar.Button>
    </Toolbar.Root>
</template>
