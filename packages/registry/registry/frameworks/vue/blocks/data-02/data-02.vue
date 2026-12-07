<script setup lang="ts">
import { ArrowLeftIcon, CircleCheckIcon, FolderTreeIcon, LayoutGridIcon, ListIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    defineComponent,
    type HTMLAttributes,
    h,
    nextTick,
    type PropType,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
    watch,
} from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import FileDetails from "#/blocks/data-02/components/file-details.vue";
import type { View } from "#/blocks/data-02/components/file-format";
import FileList from "#/blocks/data-02/components/file-list.vue";
import FolderBreadcrumb from "#/blocks/data-02/components/folder-breadcrumb.vue";
import FolderTree from "#/blocks/data-02/components/folder-tree.vue";
import { useNarrow } from "#/blocks/data-02/components/use-narrow";
import {
    FILES,
    type FileEntry,
    FOLDERS,
    fileLink,
    folderLabel,
    folderPath,
    ROOT_FOLDER,
    uploadFiles,
} from "#/blocks/data-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { DropZone } from "#/ui/drop-zone";
import { Splitter } from "#/ui/splitter";
import { Toast, type ToastData } from "#/ui/toast";
import { Toggle } from "#/ui/toggle";
import { ToggleGroup } from "#/ui/toggle-group";
import { Tooltip } from "#/ui/tooltip";

// Data 02 — a file manager: the folders in a Tree, the folder's files as a
// list or a grid with a drop zone above them, and the selected file's
// details, in three panes of a Splitter (drag a rule, or Tab onto it and
// use the arrows; the folders and the details collapse). The breadcrumb
// follows the folder and goes back up. Narrower than 720px the panes
// become one view at a time, with a way back. Everything runs on the
// fixtures in `data.ts`; an upload ends in a toast.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

type Pane = "files" | "folders" | "details";

// The block's own queue, given to its Provider: the block adds toasts from
// its own setup, above the Provider it renders (React's FileManager sits
// inside it and reads it with `useToastManager`).
const toasts = Toast.createToastManager<ToastData>();
const root = useTemplateRef<HTMLDivElement>("root");
const narrow = useNarrow(root, 720);
const filesTitle = useId();
const foldersTitle = useId();
const detailsTitle = useId();
const folder = ref(ROOT_FOLDER);
const expanded = ref<string[]>([...(FOLDERS.expandedItemIds ?? [])]);
const files = shallowRef(FILES);
const view = ref<View>("list");
const selectedId = ref<string | null>(null);
// Narrow, the one pane shown; its heading takes the focus when it
// changes, so the keyboard lands on the new view.
const pane = ref<Pane>("files");
const headings = {
    files: useTemplateRef<ComponentPublicInstance>("filesHeading"),
    folders: useTemplateRef<ComponentPublicInstance>("foldersHeading"),
    details: useTemplateRef<ComponentPublicInstance>("detailsHeading"),
};
// A heading to focus after the next render: a new narrow view, or a
// pane whose focused control just went away (a folder opened from the
// list or the breadcrumb, a deleted file).
const focusing = shallowRef<{ pane: Pane } | null>(null);
const focus = (target: Pane) => {
    focusing.value = { pane: target };
};
const go = (next: Pane) => {
    pane.value = next;
    if (narrow.value) focus(next);
};
watch(focusing, async (target) => {
    // Once the whole update is done: a menu the same choice closed gives
    // the focus back to its trigger first.
    await nextTick();
    if (target) (headings[target.pane].value?.$el as HTMLElement | undefined)?.focus();
});

const shown = computed(() => files.value[folder.value] ?? []);
const selected = computed(() => shown.value.find((file) => file.id === selectedId.value) ?? null);

const done = (title: string, description: string) =>
    toasts.add({
        title,
        description,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });

function openFolder(next: string, refocus = false) {
    folder.value = next;
    selectedId.value = null;
    // Its parents open in the tree, so the selected folder is in view.
    const parents = folderPath(next).slice(0, -1);
    expanded.value = [...expanded.value, ...parents.filter((id) => !expanded.value.includes(id))];
    go("files");
    if (refocus) focus("files");
}

function selectFile(file: FileEntry) {
    selectedId.value = file.id;
    if (narrow.value) go("details");
}

async function upload(accepted: readonly File[]) {
    if (accepted.length === 0) return;
    // The folder the files were dropped in, even if another opens meanwhile.
    const target = folder.value;
    const made = await uploadFiles(accepted);
    files.value = {
        ...files.value,
        [target]: [...(files.value[target] ?? []), ...made],
    };
    done(
        made.length === 1 ? "File uploaded" : "Files uploaded",
        `${made.length === 1 ? made[0]?.name : `${made.length} files`} added to ${folderLabel(target)}.`,
    );
}

const download = (file: FileEntry) => done("Download started", `${file.name} is on its way.`);

// The context menu's copy: the details pane copies through its
// Clipboard; a menu item writes the link itself.
async function copyLink(file: FileEntry) {
    try {
        await navigator.clipboard.writeText(fileLink(file));
        done("Link copied", `The link to ${file.name} is on your clipboard.`);
    } catch {
        toasts.add({
            title: "The link was not copied",
            description: "Copy it from the file's details instead.",
        });
    }
}

function removeFile(file: FileEntry) {
    files.value = {
        ...files.value,
        [folder.value]: (files.value[folder.value] ?? []).filter((one) => one.id !== file.id),
    };
    selectedId.value = null;
    go("files");
    focus("files");
    done("File deleted", `${file.name} was removed.`);
}

function changeView(next: string[]) {
    const value = next[0];
    if (value === "list" || value === "grid") view.value = value;
}

// The panes' layout, the panes being its slots (written once, below):
// narrow, the one pane shown; wide, the three in a Splitter.
const Panes = defineComponent({
    props: {
        narrow: { type: Boolean, required: true },
        pane: { type: String as PropType<Pane>, required: true },
    },
    setup(panes, { slots }) {
        const scroll = (slot: Pane) => h("div", { class: "h-full overflow-y-auto p-3" }, slots[slot]?.());
        return () =>
            panes.narrow
                ? h("div", { class: "min-h-0 flex-1 overflow-y-auto" }, slots[panes.pane]?.())
                : h("div", { class: foundation.panel({ class: "flex min-h-0 flex-1 overflow-hidden" }) }, [
                      h(Splitter.Group, { class: "h-full w-full" }, () => [
                          h(Splitter.Panel, { defaultSize: "14rem", minSize: "10rem", collapsible: true }, () =>
                              scroll("folders"),
                          ),
                          h(Splitter.Separator, { "aria-label": "Resize the folders" }, () => h(Splitter.Grip)),
                          h(Splitter.Panel, { minSize: "30%" }, () => scroll("files")),
                          h(Splitter.Separator, { "aria-label": "Resize the details" }, () => h(Splitter.Grip)),
                          h(Splitter.Panel, { defaultSize: "15rem", minSize: "12rem", collapsible: true }, () =>
                              scroll("details"),
                          ),
                      ]),
                  ]);
    },
});
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            ref="root"
            :class="
                cn(
                    'palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6',
                    props.class,
                )
            "
        >
            <header class="flex flex-col gap-1">
                <Text.Heading>Files</Text.Heading>
                <FolderBreadcrumb :folder="folder" @folder-change="(id: string) => openFolder(id, true)" />
            </header>
            <Panes :narrow="narrow" :pane="pane">
                <template #folders>
                    <nav :aria-labelledby="foldersTitle" class="flex flex-col gap-3">
                        <Clickable.Button v-if="narrow" variant="ghost" size="sm" class="self-start" @click="go('files')">
                            <ArrowLeftIcon class="rtl:-scale-x-100" />
                            Files
                        </Clickable.Button>
                        <Text.Heading :id="foldersTitle" ref="foldersHeading" as="h2" tabindex="-1" class="text-base outline-none"
                            >Folders</Text.Heading
                        >
                        <FolderTree
                            :folder="folder"
                            :expanded="expanded"
                            @folder-change="openFolder"
                            @expanded-change="(next: string[]) => (expanded = next)"
                        />
                    </nav>
                </template>
                <template #files>
                    <section :aria-labelledby="filesTitle" class="@container flex flex-col gap-3">
                        <div class="flex flex-wrap items-center gap-2">
                            <Clickable.Button v-if="narrow" variant="outline" size="sm" @click="go('folders')">
                                <FolderTreeIcon />
                                Folders
                            </Clickable.Button>
                            <Text.Heading
                                :id="filesTitle"
                                ref="filesHeading"
                                as="h2"
                                tabindex="-1"
                                class="me-auto text-base outline-none"
                                >{{ folderLabel(folder) }}</Text.Heading
                            >
                            <Tooltip.Provider>
                                <ToggleGroup aria-label="View" :value="[view]" @update:value="changeView">
                                    <Tooltip.Root>
                                        <Tooltip.Trigger :as="Toggle" value="list" shape="square" aria-label="List">
                                            <ListIcon />
                                        </Tooltip.Trigger>
                                        <Tooltip.Content>List view</Tooltip.Content>
                                    </Tooltip.Root>
                                    <Tooltip.Root>
                                        <Tooltip.Trigger :as="Toggle" value="grid" shape="square" aria-label="Grid">
                                            <LayoutGridIcon />
                                        </Tooltip.Trigger>
                                        <Tooltip.Content>Grid view</Tooltip.Content>
                                    </Tooltip.Root>
                                </ToggleGroup>
                            </Tooltip.Provider>
                        </div>
                        <DropZone.Template.Simple
                            hint="Any file type"
                            :announcement="({ acceptedFiles }: { acceptedFiles: readonly File[] }) => `${acceptedFiles.length} uploaded to ${folderLabel(folder)}`"
                            @file-drop="({ acceptedFiles }: { acceptedFiles: readonly File[] }) => upload(acceptedFiles)"
                            >Drop files here or click to upload</DropZone.Template.Simple
                        >
                        <FileList
                            :folder="folder"
                            :files="shown"
                            :view="view"
                            :selected="selectedId"
                            @open-folder="(id: string) => openFolder(id, true)"
                            @select-file="selectFile"
                            @download="download"
                            @copy-link="copyLink"
                            @delete="removeFile"
                        />
                    </section>
                </template>
                <template #details>
                    <aside :aria-labelledby="detailsTitle" class="flex flex-col gap-3">
                        <Clickable.Button v-if="narrow" variant="ghost" size="sm" class="self-start" @click="go('files')">
                            <ArrowLeftIcon class="rtl:-scale-x-100" />
                            {{ folderLabel(folder) }}
                        </Clickable.Button>
                        <Text.Heading :id="detailsTitle" ref="detailsHeading" as="h2" tabindex="-1" class="text-base outline-none"
                            >Details</Text.Heading
                        >
                        <FileDetails :file="selected" :folder="folder" @download="download" @delete="removeFile" />
                    </aside>
                </template>
            </Panes>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
