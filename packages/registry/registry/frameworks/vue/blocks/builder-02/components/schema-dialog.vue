<script setup lang="ts">
import { BracesIcon } from "@lucide/vue";
import { computed } from "vue";
import { Clickable } from "#/atoms/clickable";
import { type FormField, schemaOf } from "#/blocks/builder-02/data";
import { foundation } from "#/families/foundation";
import { Dialog } from "#/ui/dialog";

// The form as JSON, what the app stores and renders from: a dialog with
// the schema, read only, selectable to copy. It follows every change.
const props = defineProps<{ fields: FormField[] }>();

const json = computed(() => JSON.stringify(schemaOf(props.fields), null, 2));
</script>

<template>
    <Dialog.Root>
        <Dialog.Trigger :as="Clickable.Button" variant="outline" size="sm">
            <BracesIcon aria-hidden="true" />View JSON</Dialog.Trigger
        >
        <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Form schema</Dialog.Title>
                    <Dialog.Description>The fields as your app stores them, in order.</Dialog.Description>
                </Dialog.Header>
                <Dialog.Body>
                    <!-- The browser makes the scrolling region a tab stop. -->
                    <pre
                        :class="
                            foundation.panel({
                                class: [foundation.focusInset(), 'max-h-80 overflow-auto p-3 font-mono text-xs'],
                            })
                        "
                    >{{ json }}</pre>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.Close variant="outline" size="md">Close</Dialog.Close>
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>
</template>
