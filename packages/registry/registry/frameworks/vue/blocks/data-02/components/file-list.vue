<script setup lang="ts">
import { DownloadIcon, FileIcon, FolderIcon, InfoIcon, LinkIcon, Trash2Icon } from "@lucide/vue";
import { computed } from "vue";
import { KIND_ICONS, formatDate, formatSize, type View } from "#/blocks/data-02/components/file-format";
import { type FileEntry, folderLabel, subfolders } from "#/blocks/data-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { ContextMenu } from "#/ui/context-menu";
import { Empty } from "#/ui/empty";

// An entry: a pressable row (list) or tile (grid). A folder opens; a file
// is selected and shown in the details. The selected file is the set's
// `current` one.
const entry = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-start text-sm transition-colors duration-150",
);

// The folder's contents: its folders first, then its files, as a list
// (name, size, date) or a grid of tiles. Both are lists of buttons in the
// tab order; nothing in them needs the arrows. A file's Context Menu
// (right-click, a long press, or Shift+F10) holds what the details pane
// offers: show the details, download, copy the link, delete.
const props = defineProps<{
    folder: string;
    files: readonly FileEntry[];
    view: View;
    selected: string | null;
}>();
const emit = defineEmits<{
    openFolder: [folder: string];
    selectFile: [file: FileEntry];
    download: [file: FileEntry];
    copyLink: [file: FileEntry];
    delete: [file: FileEntry];
}>();

const folders = computed(() => subfolders(props.folder));
const grid = computed(() => props.view === "grid");
</script>

<template>
    <Empty.Root v-if="folders.length + files.length === 0">
        <Empty.Header>
            <Empty.Icon>
                <FolderIcon />
            </Empty.Icon>
            <Empty.Title>This folder is empty</Empty.Title>
            <Empty.Description>Drop files above to add them here.</Empty.Description>
        </Empty.Header>
    </Empty.Root>
    <ul
        v-else
        :aria-label="`Contents of ${folderLabel(folder)}`"
        :class="grid ? 'grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2' : 'flex flex-col'"
    >
        <li v-for="id in folders" :key="id">
            <button type="button" :class="cn(entry, grid && 'flex-col py-4')" @click="emit('openFolder', id)">
                <FolderIcon
                    aria-hidden="true"
                    :class="cn('shrink-0 text-palette-accent/85', grid ? 'size-8' : 'size-icon')"
                />
                <span class="min-w-0 flex-1 break-words font-medium">{{ folderLabel(id) }}</span>
                <span v-if="!grid" class="text-palette-accent/85">Folder</span>
            </button>
        </li>
        <li v-for="file in files" :key="file.id">
            <ContextMenu.Root>
                <ContextMenu.Trigger
                    as="button"
                    type="button"
                    :aria-current="file.id === selected || undefined"
                    :class="cn(entry, grid && 'flex-col py-4')"
                    @click="emit('selectFile', file)"
                >
                    <component
                        :is="KIND_ICONS[file.kind] ?? FileIcon"
                        aria-hidden="true"
                        :class="cn('shrink-0 text-palette-accent/85', grid ? 'size-8' : 'size-icon')"
                    />
                    <span :class="cn('min-w-0 flex-1 break-words', grid && 'text-center')">{{ file.name }}</span>
                    <template v-if="!grid">
                        <span class="shrink-0 text-palette-accent/85 tabular-nums">{{ formatSize(file.size) }}</span>
                        <span class="hidden w-28 shrink-0 text-end text-palette-accent/85 @md:block">{{
                            formatDate(file.modified)
                        }}</span>
                    </template>
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.Item @click="emit('selectFile', file)">
                        <InfoIcon />
                        Show details
                    </ContextMenu.Item>
                    <ContextMenu.Item @click="emit('download', file)">
                        <DownloadIcon />
                        Download
                    </ContextMenu.Item>
                    <ContextMenu.Item @click="emit('copyLink', file)">
                        <LinkIcon />
                        Copy link
                    </ContextMenu.Item>
                    <ContextMenu.Separator />
                    <ContextMenu.Item class="palette-danger" @click="emit('delete', file)">
                        <Trash2Icon />
                        Delete
                    </ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Root>
        </li>
    </ul>
</template>
