<script setup lang="ts">
import { type HTMLAttributes, onBeforeUnmount, onMounted, type Ref, ref, useTemplateRef } from "vue";
import { Text } from "#/atoms/text";
import EditorTabs from "#/blocks/application-shell-04/components/editor-tabs.vue";
import FileTree from "#/blocks/application-shell-04/components/file-tree.vue";
import { FIRST_FILE } from "#/blocks/application-shell-04/data";
import { cn } from "#/lib/cn";
import { Splitter } from "#/ui/splitter";

// Application Shell 04 — an explorer: the project's files in a Tree, in a
// Splitter pane beside the open files in tabs. Choosing a file opens it in
// a tab, or brings its tab to the front; closing the tab in front shows
// the one before it. The separator resizes the panes by pointer, or with
// the arrows once focused (Enter collapses the tree). Under 40rem the
// panes stack, the tree above the tabs, and the separator resizes them
// vertically.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

// Below this inline size the panes stack.
const STACK_BELOW_REM = 40;

const root = useTemplateRef<HTMLDivElement>("root");
const stacked = useStacked(root);
const tabs = ref<readonly string[]>([FIRST_FILE]);
const active = ref<string | undefined>(FIRST_FILE);

function open(id: string) {
    if (!tabs.value.includes(id)) tabs.value = [...tabs.value, id];
    active.value = id;
}

function close(id: string) {
    const index = tabs.value.indexOf(id);
    const rest = tabs.value.filter((tab) => tab !== id);
    tabs.value = rest;
    if (active.value === id) active.value = rest[Math.max(0, index - 1)];
}

// Whether the block is narrower than STACK_BELOW_REM, measured on the
// block itself (not the window), so it stacks in a narrow column too.
function useStacked(element: Readonly<Ref<HTMLElement | null>>) {
    const stacked = ref(false);
    let observer: ResizeObserver | undefined;
    onMounted(() => {
        const node = element.value;
        if (!node) return;
        observer = new ResizeObserver(([entry]) => {
            if (!entry) return;
            const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
            stacked.value = entry.contentRect.width < STACK_BELOW_REM * rem;
        });
        observer.observe(node);
    });
    onBeforeUnmount(() => observer?.disconnect());
    return stacked;
}
</script>

<template>
    <div
        ref="root"
        :class="
            cn(
                'palette-surface flex h-full min-h-[32rem] w-full flex-col bg-palette-base text-palette-contrast',
                props.class,
            )
        "
    >
        <header class="flex h-12 shrink-0 items-center border-b border-palette-line px-4">
            <Text.Heading class="text-sm">acme-web</Text.Heading>
        </header>
        <main class="flex min-h-0 flex-1">
            <!-- A new orientation is a new layout: the group starts over. -->
            <Splitter.Group
                :key="stacked ? 'stacked' : 'side'"
                :orientation="stacked ? 'vertical' : 'horizontal'"
                class="h-full w-full"
            >
                <Splitter.Panel
                    id="files"
                    :default-size="stacked ? '40%' : '30%'"
                    :min-size="stacked ? '20%' : '10rem'"
                    max-size="70%"
                    collapsible
                >
                    <section aria-label="Explorer" class="h-full overflow-auto p-1">
                        <FileTree :active="active" @open="open" />
                    </section>
                </Splitter.Panel>
                <Splitter.Separator aria-label="Resize the explorer">
                    <Splitter.Grip />
                </Splitter.Separator>
                <Splitter.Panel id="editor" min-size="30%">
                    <section aria-label="Editor" class="h-full">
                        <EditorTabs
                            :tabs="tabs"
                            :active="active"
                            @activate="(id) => (active = id)"
                            @close="close"
                        />
                    </section>
                </Splitter.Panel>
            </Splitter.Group>
        </main>
    </div>
</template>
