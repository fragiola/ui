<script setup lang="ts">
import { createModel, MAIN_LAYOUT, type TabOf, useModelState } from "@fragiola/dockable-vue";
import { FolderTreeIcon, type LucideIcon, PanelRightIcon, TerminalIcon } from "@lucide/vue";
import { computed, type HTMLAttributes, useTemplateRef, watch } from "vue";
import { Text } from "#/atoms/text";
import ConsoleOutput from "#/blocks/builder-03/components/console-output.vue";
import Explorer from "#/blocks/builder-03/components/explorer.vue";
import FileEditor from "#/blocks/builder-03/components/file-editor.vue";
import PropertiesPanel from "#/blocks/builder-03/components/properties-panel.vue";
import { useWide } from "#/blocks/builder-03/components/use-wide";
import { BORDERS, type DockTypes, FILES, fileTab, WORKSPACE } from "#/blocks/builder-03/data";
import { cn } from "#/lib/cn";
import { Dockable } from "#/ui/dockable";
import { Toggle } from "#/ui/toggle";

type Panel = keyof typeof BORDERS;

const PANELS: { panel: Panel; label: string; icon: LucideIcon }[] = [
    { panel: "explorer", label: "Explorer", icon: FolderTreeIcon },
    { panel: "properties", label: "Properties", icon: PanelRightIcon },
    { panel: "console", label: "Console", icon: TerminalIcon },
];

// Builder 03 — a workspace on Dockable: the project's files in a Tree
// explorer (a start border) that opens each one as an editor tab, editor
// tabs to move, split (drag one to a tabset's edge) and close, a
// properties panel (an end border) that follows the active tab, and a
// console (a bottom border). The toolbar's toggles open and close each
// border, as its own tab in the border's strip does. Below 900px of its
// own width the borders open over the editor and start closed, so the
// editor keeps the width; opening a file from the explorer there closes
// it again.
//
// The layout is the package's model, created once from `WORKSPACE` (outside
// Vue's reactivity); save it with `model.get("layout-json")`, which is the
// app's call.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const model = createModel<DockTypes>(WORKSPACE);
const root = useTemplateRef<HTMLDivElement>("root");
const wide = useWide(root, 900);

// Docked and open on a wide workspace; over the editor and closed on a
// narrow one.
watch(
    wide,
    (isWide) => {
        model.run("batch", {
            commands: [BORDERS.explorer, BORDERS.properties].map((borderId) => ({
                command: "border.configure" as const,
                payload: {
                    borderId,
                    mode: isWide ? ("docked" as const) : ("overlay" as const),
                    open: isWide,
                },
            })),
        });
    },
    { immediate: true },
);

// The tab in front of the active tabset, or of the first one before a
// tabset was ever activated.
const active = useModelState<DockTypes, TabOf<DockTypes> | undefined>(
    (_state, m) => {
        const tabset = m.get("default-tabset", {});
        return tabset ? m.get("selected-tab-by", { tabsetId: tabset.id }) : undefined;
    },
    { model },
);
const activeFileId = computed(() => (active.value?.component === "file" ? active.value.data.fileId : undefined));
const openCount = useModelState<DockTypes, number>((_state, m) => m.get("all-tabs").filter((tab) => tab.component === "file").length, { model });
const open = useModelState<DockTypes, Record<Panel, boolean>>(
    (_state, m) => ({
        explorer: m.is("border-open", { borderId: BORDERS.explorer }),
        properties: m.is("border-open", { borderId: BORDERS.properties }),
        console: m.is("border-open", { borderId: BORDERS.console }),
    }),
    { model, isEqual: sameOpen },
);

function sameOpen(a: Record<Panel, boolean>, b: Record<Panel, boolean>) {
    return a.explorer === b.explorer && a.properties === b.properties && a.console === b.console;
}

const openFile = (fileId: string) => {
    const tab = model.get("all-tabs").find((each) => each.component === "file" && each.data.fileId === fileId);
    if (tab) model.run("tab.select", { tabId: tab.id });
    else {
        const to = model.get("default-tabset", {})?.id ?? model.get("root-row", {})?.id ?? MAIN_LAYOUT;
        model.run("tab.add", { ...fileTab(fileId), to, select: true });
    }
    if (!wide.value) {
        model.run("border.configure", {
            borderId: BORDERS.explorer,
            open: false,
        });
        // The explorer the focus was in is gone: it goes to the file's
        // tab, in front of the editor.
        requestAnimationFrame(() => root.value?.querySelector<HTMLElement>("[data-slot=dockable-tab][aria-selected=true]")?.focus());
    }
};
</script>

<!-- The docking layout, from Template.Simple: tabs, splitters, the borders
     and the drop indicator. Popouts are off: a block ships no host page. -->
<template>
    <div ref="root" :class="cn('palette-surface flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast', props.class)">
        <header class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
            <div class="flex min-w-0 flex-1 basis-40 flex-col">
                <Text.Heading class="text-lg">Workspace</Text.Heading>
                <p aria-live="polite" class="min-h-5 font-mono text-xs leading-5 break-all text-palette-accent/85">{{ activeFileId ? FILES[activeFileId]?.path : "No file open" }}</p>
            </div>
            <div class="flex flex-wrap items-center gap-1">
                <Toggle
                    v-for="{ panel, label, icon } in PANELS"
                    :key="panel"
                    size="sm"
                    :pressed="open[panel]"
                    @update:pressed="(next: boolean) => model.run('border.configure', { borderId: BORDERS[panel], open: next })"
                >
                    <component :is="icon" aria-hidden="true" />{{ label }}
                </Toggle>
            </div>
        </header>
        <Dockable.Template.Simple :model="model" :supports-popout="false" class="min-h-0 flex-1" v-slot="{ tab }">
            <FileEditor v-if="tab.component === 'file'" :file-id="tab.data.fileId" />
            <Explorer v-else-if="tab.component === 'explorer'" :active-file-id="activeFileId" @open="openFile" />
            <PropertiesPanel v-else-if="tab.component === 'properties'" :file-id="activeFileId" :open-count="openCount" />
            <ConsoleOutput v-else-if="tab.component === 'console'" />
        </Dockable.Template.Simple>
    </div>
</template>
