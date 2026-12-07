<script setup lang="ts">
import { selection } from "@fragiola/tree-vue/selection";
import { typeAhead } from "@fragiola/tree-vue/type-ahead";
import { FileIcon, FolderIcon } from "@lucide/vue";
import { computed } from "vue";
import { FILES, PROJECT } from "#/blocks/application-shell-04/data";
import { Tree } from "#/ui/tree";

// The project's files as a Tree: arrows move, Enter or a click selects,
// a letter jumps to the next name that starts with it. Selecting a file
// opens it (`@open`); a folder opens and closes from its row. The
// selection follows the active tab, so the tree always shows which file is
// in front.

const features = [selection({ mode: "single" }), typeAhead()] as const;

const props = defineProps<{ active: string | undefined }>();
const emit = defineEmits<{ open: [fileId: string] }>();

const selected = computed(() => (props.active ? [props.active] : []));

function change(ids: string[]) {
    const id = ids.at(-1);
    if (id && FILES[id]) emit("open", id);
}
</script>

<template>
    <Tree.Template.Simple
        :default-tree="PROJECT"
        :features="features"
        aria-label="Project files"
        expand-on-click
        :selected-item-ids="selected"
        @update:selected-item-ids="change"
    >
        <template #icon="{ item }">
            <FolderIcon v-if="item.kind === 'folder'" aria-hidden="true" />
            <FileIcon v-else aria-hidden="true" />
        </template>
    </Tree.Template.Simple>
</template>
