<script setup lang="ts">
import { XIcon } from "@lucide/vue";
import { type ComponentPublicInstance, useId, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { Card } from "#/ui/card";
import { Clipboard } from "#/ui/clipboard";

// The report as CSV, written by the package's export from the table as it
// shows it: the text, and a button that copies it, ready to paste into a
// spreadsheet. No download: the block has no file system. Dismiss hands
// the focus back to the button that exported it (`dismiss`). Its heading
// is exposed (`heading()`), as React's ref.
const props = defineProps<{
    csv: string;
    lines: number;
}>();

const emit = defineEmits<{ dismiss: [] }>();

const titleId = useId();
const title = useTemplateRef<ComponentPublicInstance>("title");

defineExpose({
    heading: () => (title.value?.$el as HTMLHeadingElement | undefined) ?? null,
});

const preClass = foundation.panel({
    class: [foundation.focusInset(), "max-h-48 overflow-auto p-3 font-mono text-xs"],
});
</script>

<template>
    <Card.Root role="region" :aria-labelledby="titleId" class="min-w-0">
        <Card.Header>
            <Card.Title :id="titleId" ref="title" :tabindex="-1" as="h2" class="outline-none">CSV export</Card.Title>
            <Card.Description>{{ props.lines }} lines, as the table shows them.</Card.Description>
            <Card.Action class="flex items-center gap-1">
                <Clipboard.Root :value="props.csv" announcement="CSV copied">
                    <Clipboard.Trigger class="aspect-auto px-3">
                        <template #default="{ state }">
                            <Clipboard.Indicator />
                            {{ state.copied ? "Copied" : "Copy CSV" }}
                        </template>
                    </Clipboard.Trigger>
                </Clipboard.Root>
                <Clickable.Button
                    variant="icon"
                    shape="square"
                    size="sm"
                    aria-label="Dismiss the export"
                    @click="emit('dismiss')"
                >
                    <XIcon />
                </Clickable.Button>
            </Card.Action>
        </Card.Header>
        <Card.Content>
            <pre :class="preClass">{{ props.csv }}</pre>
        </Card.Content>
    </Card.Root>
</template>
