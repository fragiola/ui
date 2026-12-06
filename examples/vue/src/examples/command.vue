<script setup lang="ts">
import {
    CalendarIcon,
    FileTextIcon,
    PlusIcon,
    SearchIcon,
    SettingsIcon,
    UserIcon,
} from "@lucide/vue";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Clickable } from "#/components/atoms/clickable";
import { Command, type CommandActionGroup } from "#/components/ui/command";
import { Dialog } from "#/components/ui/dialog";
import { Kbd } from "#/components/ui/kbd";

// A project tool's command palette, twice: on the page, and in a dialog
// opened by its button or by Cmd/Ctrl+K (the app's own shortcut). Typing
// filters the actions and highlights the best match, the arrows move the
// highlight, Enter runs it. The focus stays in the input. The page's
// palette is the template; the dialog's is written from its parts.
const ran = ref<string | null>(null);
const open = ref(false);
const run = (value: string) => {
    ran.value = value;
};

function onKeyDown(event: KeyboardEvent) {
    if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        open.value = !open.value;
    }
}
onMounted(() => document.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => document.removeEventListener("keydown", onKeyDown));

const groups: CommandActionGroup[] = [
    {
        label: "Suggestions",
        actions: [
            { value: "New issue", icon: PlusIcon, shortcut: "C", onSelect: run },
            {
                value: "Open calendar",
                icon: CalendarIcon,
                keywords: ["schedule", "events"],
                onSelect: run,
            },
            {
                value: "Search documents",
                icon: FileTextIcon,
                shortcut: "/",
                onSelect: run,
            },
        ],
    },
    {
        label: "Settings",
        actions: [
            { value: "Profile", icon: UserIcon, shortcut: "⌘P", onSelect: run },
            {
                value: "Preferences",
                icon: SettingsIcon,
                shortcut: "⌘,",
                onSelect: run,
            },
            { value: "Billing", disabled: true },
        ],
    },
];

const PAGES = ["Inbox", "My issues", "Projects", "Roadmap"];
</script>

<template>
    <div class="palette-surface flex w-full flex-col items-start gap-4 bg-palette-base text-palette-contrast">
        <Command.Template.Simple :groups="groups" aria-label="Command" class="h-auto max-w-sm" />
        <div class="flex items-center gap-3">
            <Dialog.Root v-model:open="open">
                <Dialog.Trigger :as="Clickable.Button" variant="outline">
                    <SearchIcon />
                    Search…
                    <Kbd>⌘K</Kbd>
                </Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Backdrop />
                    <Dialog.Content :show-close="false" class="overflow-hidden">
                        <Dialog.Title class="sr-only">Command palette</Dialog.Title>
                        <Command.Root class="border-0">
                            <Command.Input aria-label="Command" placeholder="Type a command or search…" />
                            <Command.List>
                                <Command.Group>
                                    <Command.GroupLabel>Navigation</Command.GroupLabel>
                                    <Command.Item
                                        v-for="page in PAGES"
                                        :key="page"
                                        :value="`Go to ${page}`"
                                        @select="
                                            (value: string) => {
                                                run(value);
                                                open = false;
                                            }
                                        "
                                    >
                                        <FileTextIcon />
                                        <span>Go to {{ page }}</span>
                                    </Command.Item>
                                </Command.Group>
                            </Command.List>
                            <Command.Empty>No results found.</Command.Empty>
                        </Command.Root>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
            <span class="text-sm text-palette-accent/85">{{ ran ? `Ran “${ran}”.` : "Nothing run yet." }}</span>
        </div>
    </div>
</template>
