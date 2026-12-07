<script setup lang="ts">
import { BracesIcon } from "@lucide/vue";
import { foundation } from "#/families/foundation";
import { Clipboard } from "#/ui/clipboard";
import { Dialog } from "#/ui/dialog";
import { Toolbar } from "#/ui/toolbar";

// The workflow as JSON: the flow document, what `createFlowModel` loads
// back and the app stores. Read only and selectable, with a copy button
// that announces the copy. It follows every change.
const props = defineProps<{ json: string }>();
</script>

<template>
    <Dialog.Root>
        <Dialog.Trigger :as="Toolbar.Button" aria-label="Export JSON">
            <BracesIcon aria-hidden="true" />
            <span class="hidden @2xl:inline">Export JSON</span>
        </Dialog.Trigger>
        <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Export workflow</Dialog.Title>
                    <Dialog.Description>The steps and their connections as a flow document, ready to store and load again.</Dialog.Description>
                </Dialog.Header>
                <Dialog.Body>
                    <!-- The browser makes the scrolling region a tab stop. -->
                    <pre :class="foundation.panel({ class: [foundation.focusInset(), 'max-h-80 overflow-auto p-3 font-mono text-xs'] })">{{ props.json }}</pre>
                </Dialog.Body>
                <Dialog.Footer>
                    <Clipboard.Root :value="props.json" announcement="Workflow JSON copied">
                        <Clipboard.Trigger class="aspect-auto px-3">
                            <template #default="{ state }"><Clipboard.Indicator />{{ state.copied ? "Copied" : "Copy JSON" }}</template>
                        </Clipboard.Trigger>
                    </Clipboard.Root>
                    <Dialog.Close variant="outline" size="md">Close</Dialog.Close>
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>
</template>
