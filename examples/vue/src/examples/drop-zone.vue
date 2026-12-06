<script setup lang="ts">
import { ref } from "vue";
import { DropZone } from "#/components/ui/drop-zone";

type Drop = { acceptedFiles: File[]; rejectedFiles: File[] };

// A contacts import in the default look: DropZone.Template.Simple takes CSV
// files dropped on it, pasted on it (Ctrl or Cmd+V while it has the focus)
// or picked in the dialog a press opens (Enter, Space, a click). It keeps no
// files: the app lists what it was given, and the zone announces the app's
// text to a screen reader. While files are dragged over it the zone shows
// the dashed `ring` drop outline. Then the states a reader needs: that
// drag-over look, held on for the reader to see, and a disabled zone.
const received = ref<string[]>([]);
const rejected = ref<string[]>([]);

function drop({ acceptedFiles, rejectedFiles }: Drop) {
    received.value = [...received.value, ...acceptedFiles.map((file) => file.name)];
    rejected.value = rejectedFiles.map((file) => file.name);
}

const announce = ({ acceptedFiles, rejectedFiles }: Drop) =>
    `${acceptedFiles.length} imported, ${rejectedFiles.length} not a CSV file`;
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
        <div class="flex max-w-md flex-col gap-3">
            <DropZone.Template.Simple accept=".csv" hint="CSV files only" :announcement="announce" @file-drop="drop">
                Drop contacts here or click to choose
            </DropZone.Template.Simple>
            <ul class="flex flex-col gap-1 text-sm">
                <!-- the same file may be dropped twice: its place is its key -->
                <li v-for="(name, index) in received" :key="index">Imported {{ name }}</li>
                <li v-for="(name, index) in rejected" :key="`rejected-${index}`" class="palette-danger text-palette-accent">
                    {{ name }} is not a CSV file.
                </li>
                <li v-if="received.length + rejected.length === 0" class="text-palette-accent/85">
                    No contacts imported yet.
                </li>
            </ul>
        </div>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">states</span>
            <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
                <DropZone.Template.Simple class="w-60" data-drop-target="" hint="dragging files over it">
                    Drag-over
                </DropZone.Template.Simple>
                <DropZone.Template.Simple class="w-60" disabled hint="disabled">Uploads are paused</DropZone.Template.Simple>
            </div>
        </div>
    </div>
</template>
