<script setup lang="ts">
import { XIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";
import { FILES } from "#/blocks/application-shell-04/data";
import { Empty } from "#/ui/empty";
import { Tabs } from "#/ui/tabs";
import { Tooltip } from "#/ui/tooltip";

// The open files as tabs, the one in front showing its text. The arrows
// move between the tabs; the close button beside the strip closes the tab
// in front (a button inside a tab would be a control in a control). With
// no tab open, the panel says how to open one.
defineProps<{ tabs: readonly string[]; active: string | undefined }>();
const emit = defineEmits<{ activate: [fileId: string]; close: [fileId: string] }>();
</script>

<template>
    <Empty.Root v-if="!active" class="h-full">
        <Empty.Description>Choose a file in the tree to open it here.</Empty.Description>
    </Empty.Root>
    <Tabs.Root
        v-else
        :value="active"
        class="flex h-full min-h-0 flex-col gap-0"
        @update:value="(value: string) => emit('activate', String(value))"
    >
        <div class="flex items-center gap-1 border-b border-palette-line pe-1">
            <div class="min-w-0 flex-1 overflow-x-auto">
                <Tabs.List aria-label="Open files" class="w-max">
                    <!-- An editor's tab strip is structure: square at every
                         radius level (the shape policy). -->
                    <Tabs.Tab v-for="id in tabs" :key="id" :value="id" class="rounded-none">{{ FILES[id]?.label }}</Tabs.Tab>
                    <Tabs.Indicator />
                </Tabs.List>
            </div>
            <Tooltip.Root>
                <Tooltip.Trigger
                    :as="Clickable.Button"
                    variant="icon"
                    shape="square"
                    size="sm"
                    :aria-label="`Close ${FILES[active]?.label}`"
                    @click="emit('close', active)"
                >
                    <XIcon />
                </Tooltip.Trigger>
                <Tooltip.Content>Close tab</Tooltip.Content>
            </Tooltip.Root>
        </div>
        <Tabs.Panel v-for="id in tabs" :key="id" :value="id" class="min-h-0 flex-1 overflow-auto">
            <pre dir="ltr" class="p-4 font-mono text-xs leading-relaxed text-palette-accent/85">{{ FILES[id]?.text }}</pre>
        </Tabs.Panel>
    </Tabs.Root>
</template>
