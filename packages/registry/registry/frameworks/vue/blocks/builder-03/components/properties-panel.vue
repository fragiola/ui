<script setup lang="ts">
import { FileQuestionIcon } from "@lucide/vue";
import { computed } from "vue";
import { FILES } from "#/blocks/builder-03/data";
import { Empty } from "#/ui/empty";

// What the active editor tab holds: the file's name, its path, its
// language and its size. It follows the tab in front of the active
// tabset, whichever way it got there (a click on a tab, the explorer, a
// close that brought another forward).
const props = defineProps<{ fileId: string | undefined; openCount: number }>();

const file = computed(() => (props.fileId ? FILES[props.fileId] : undefined));
const rows = computed((): [string, string][] => {
    const current = file.value;
    if (!current) return [];
    const lines = current.source.split("\n").length;
    return [
        ["Path", current.path],
        ["Language", current.language],
        ["Lines", String(lines)],
        ["Size", `${new Blob([current.source]).size} bytes`],
        ["Open tabs", String(props.openCount)],
    ];
});
</script>

<template>
    <Empty.Root v-if="!file">
        <Empty.Header>
            <Empty.Icon>
                <FileQuestionIcon aria-hidden="true" />
            </Empty.Icon>
            <Empty.Title as="h2">No file open</Empty.Title>
            <Empty.Description>Open a file from the explorer to see its properties.</Empty.Description>
        </Empty.Header>
    </Empty.Root>
    <section v-else aria-label="File properties" class="flex flex-col gap-3 p-3">
        <h2 class="font-medium break-all">{{ file.name }}</h2>
        <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
            <div v-for="[term, value] in rows" :key="term" class="contents">
                <dt class="text-palette-accent/85">{{ term }}</dt>
                <dd class="font-mono text-xs leading-5 break-all">{{ value }}</dd>
            </div>
        </dl>
    </section>
</template>
