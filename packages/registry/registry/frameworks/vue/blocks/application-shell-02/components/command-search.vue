<script setup lang="ts">
import { FileTextIcon, SearchIcon, UsersRoundIcon } from "@lucide/vue";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { PAGES, TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { Command } from "#/ui/command";
import { Dialog } from "#/ui/dialog";
import { Kbd } from "#/ui/kbd";

// Search the app from anywhere: the button in the header, or ⌘K / Ctrl+K
// on the page, opens a command palette in a dialog. It finds every page
// (by its title, or the item and group it is under) and every team;
// choosing one goes there (the `navigate` and `team` events) and closes the
// dialog, which gives the focus back to where it was.
const emit = defineEmits<{ navigate: [page: string]; team: [team: Team] }>();

const open = ref(false);
function onKeyDown(event: KeyboardEvent) {
    if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        open.value = !open.value;
    }
}
onMounted(() => document.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => document.removeEventListener("keydown", onKeyDown));

function goTo(page: string) {
    emit("navigate", page);
    open.value = false;
}
function switchTo(team: Team) {
    emit("team", team);
    open.value = false;
}
</script>

<template>
    <Dialog.Root v-model:open="open">
        <Dialog.Trigger :as="Clickable.Button" variant="outline" size="sm" aria-keyshortcuts="Meta+K Control+K">
            <SearchIcon />
            <span class="hidden @lg:inline">Search…</span>
            <span class="sr-only @lg:hidden">Search</span>
            <Kbd class="hidden @lg:inline-flex">⌘K</Kbd>
        </Dialog.Trigger>
        <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Content :show-close="false" class="overflow-hidden">
                <Dialog.Title class="sr-only">Search</Dialog.Title>
                <Command.Root class="border-0">
                    <Command.Input aria-label="Search pages and teams" placeholder="Go to a page or a team…" />
                    <Command.List>
                        <Command.Group>
                            <Command.GroupLabel>Pages</Command.GroupLabel>
                            <Command.Item
                                v-for="page in PAGES"
                                :key="page.id"
                                :value="page.title"
                                :keywords="[page.item.title, page.group.label]"
                                @select="goTo(page.id)"
                            >
                                <FileTextIcon />
                                <span>{{ page.title }}</span>
                            </Command.Item>
                        </Command.Group>
                        <Command.Group>
                            <Command.GroupLabel>Teams</Command.GroupLabel>
                            <Command.Item v-for="team in TEAMS" :key="team.id" :value="`Switch to ${team.name}`" @select="switchTo(team)">
                                <UsersRoundIcon />
                                <span>Switch to {{ team.name }}</span>
                            </Command.Item>
                        </Command.Group>
                    </Command.List>
                    <Command.Empty>No page or team found.</Command.Empty>
                </Command.Root>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>
</template>
