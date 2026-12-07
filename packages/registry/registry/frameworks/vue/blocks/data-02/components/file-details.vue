<script setup lang="ts">
import { DownloadIcon, FileIcon, InfoIcon, Trash2Icon } from "@lucide/vue";
import { computed, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { formatDate, formatSize, KIND_ICONS } from "#/blocks/data-02/components/file-format";
import { type FileEntry, fileLink, folderLabel, folderPath } from "#/blocks/data-02/data";
import { Clipboard } from "#/ui/clipboard";
import { Empty } from "#/ui/empty";
import { FeaturedIcon } from "#/ui/featured-icon";

// The selected file: its kind's icon, its name, then its type, size, date
// and folder, its share link to copy (a Clipboard), and what can be done
// with it. Nothing selected, it says how to select one.
const props = defineProps<{ file: FileEntry | null; folder: string }>();
const emit = defineEmits<{ download: [file: FileEntry]; delete: [file: FileEntry] }>();

const id = useId();
const facts = computed(() => {
    const file = props.file;
    if (!file) return [];
    return [
        ["Type", file.kind.charAt(0).toUpperCase() + file.kind.slice(1)],
        ["Size", formatSize(file.size)],
        ["Modified", formatDate(file.modified)],
        ["Location", folderPath(props.folder).map(folderLabel).join(" / ")],
    ];
});
</script>

<template>
    <Empty.Root v-if="!file">
        <Empty.Header>
            <Empty.Icon>
                <InfoIcon />
            </Empty.Icon>
            <Empty.Title>No file selected</Empty.Title>
            <Empty.Description>Select a file to see its details.</Empty.Description>
        </Empty.Header>
    </Empty.Root>
    <div v-else class="flex flex-col gap-4">
        <div class="flex flex-col items-center gap-3 text-center">
            <FeaturedIcon class="size-14">
                <component :is="KIND_ICONS[file.kind] ?? FileIcon" />
            </FeaturedIcon>
            <p class="break-words font-medium">{{ file.name }}</p>
        </div>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <div v-for="[term, value] in facts" :key="term" class="contents">
                <dt class="text-palette-accent/85">{{ term }}</dt>
                <dd class="min-w-0 break-words">{{ value }}</dd>
            </div>
        </dl>
        <div class="flex flex-col gap-2">
            <Text.Label :for="`${id}-link`">Share link</Text.Label>
            <Clipboard.Template.Simple :id="`${id}-link`" :value="fileLink(file)" announcement="Link copied" />
        </div>
        <div class="flex flex-wrap gap-2">
            <Clickable.Button variant="outline" size="sm" @click="emit('download', file)">
                <DownloadIcon />
                Download
            </Clickable.Button>
            <Clickable.Button variant="outline" size="sm" class="palette-danger" @click="emit('delete', file)">
                <Trash2Icon />
                Delete
            </Clickable.Button>
        </div>
    </div>
</template>
