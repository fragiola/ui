<script setup lang="ts">
import { selection } from "@fragiola/tree-vue/selection";
import { typeAhead } from "@fragiola/tree-vue/type-ahead";
import { FolderIcon, FolderOpenIcon } from "@lucide/vue";
import { FOLDERS } from "#/blocks/data-02/data";
import { Tree } from "#/ui/tree";

// Made once: a tree installs its features when it mounts.
const features = [selection({ mode: "single" }), typeAhead()] as const;

// The folders, a Tree with one selected folder: the one the files and the
// breadcrumb show. Click a folder, or Tab in and use the arrows, Home, End
// and Enter, and type a name. Selection and expansion are the block's
// (`folder`, `expanded`), so the breadcrumb and the list move it too.
defineProps<{ folder: string; expanded: readonly string[] }>();
const emit = defineEmits<{ folderChange: [folder: string]; expandedChange: [expanded: string[]] }>();

function select(ids: string[]) {
    // A click on the selected folder keeps it: one is always shown.
    const next = ids[0];
    if (next) emit("folderChange", next);
}
</script>

<template>
    <Tree.Template.Simple
        :default-tree="FOLDERS"
        :features="features"
        aria-label="Folders"
        :selected-item-ids="[folder]"
        :expanded-item-ids="expanded"
        @update:selected-item-ids="select"
        @update:expanded-item-ids="(ids: string[]) => emit('expandedChange', ids)"
    >
        <template #icon="{ item }">
            <FolderOpenIcon v-if="item.id === folder" aria-hidden="true" />
            <FolderIcon v-else aria-hidden="true" />
        </template>
    </Tree.Template.Simple>
</template>
