<script setup lang="ts">
import { selection } from "@fragiola/tree-vue/selection";
import { typeAhead } from "@fragiola/tree-vue/type-ahead";
import { FileIcon, FolderIcon } from "@lucide/vue";
import { ref, watch } from "vue";
import { FILES, PROJECT } from "#/blocks/builder-03/data";
import { Tree } from "#/ui/tree";

const features = [selection({ mode: "single" }), typeAhead()] as const;

// The project's files as a Tree: click a file, or move to it with the
// arrows and press Enter, and it opens as an editor tab (or comes to the
// front when it is open). The selection follows the active editor tab, so
// the tree always shows which file is in front.
const props = defineProps<{ activeFileId: string | undefined }>();
const emit = defineEmits<{ open: [fileId: string] }>();

const selected = ref<readonly string[]>(props.activeFileId ? [props.activeFileId] : []);
watch(
    () => props.activeFileId,
    (id) => {
        selected.value = id ? [id] : [];
    },
);

const change = (ids: readonly string[]) => {
    selected.value = ids;
    const id = ids[0];
    if (id && FILES[id]) emit("open", id);
};
</script>

<template>
    <Tree.Template.Simple
        :default-tree="PROJECT"
        :features="features"
        aria-label="Project files"
        :expand-on-click="true"
        :selected-item-ids="selected"
        class="p-1"
        @update:selected-item-ids="change"
    >
        <template #icon="{ item }">
            <FolderIcon v-if="item.kind === 'folder'" aria-hidden="true" />
            <FileIcon v-else aria-hidden="true" />
        </template>
    </Tree.Template.Simple>
</template>
