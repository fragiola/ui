<script setup lang="ts">
import { ChevronRightIcon } from "@lucide/vue";
import {
    computed,
    type HTMLAttributes,
    nextTick,
    ref,
    shallowRef,
    watch,
} from "vue";
import { Text } from "#/atoms/text";
import CommandSearch from "#/blocks/application-shell-02/components/command-search.vue";
import NavGroups from "#/blocks/application-shell-02/components/nav-groups.vue";
import TeamSwitcher from "#/blocks/application-shell-02/components/team-switcher.vue";
import { pageOf, TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Breadcrumb } from "#/ui/breadcrumb";
import { Separator } from "#/ui/separator";
import { Sidebar } from "#/ui/sidebar";

// Application Shell 02 — an inset sidebar: the page is a card on the
// sidebar's raised floor. At the top, the team switcher; below it, groups
// that fold and items that open the pages under them; in the header, the
// breadcrumb and a command search (⌘K or Ctrl+K) that goes to any page or
// team. The sidebar hides from its trigger or Ctrl/⌘+B, and is a drawer
// on a narrow page. The focus moves to the title of the page chosen.
//
// The one prop is `class`, the palette channel of the page card
// (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const team = ref<Team>(TEAMS[0] as Team);
const current = ref("inbox");
const page = computed(() => pageOf(current.value));
const content = shallowRef<HTMLDivElement | null>(null);
watch(current, async () => {
    // Once the whole update is done: an overlay the same choice closed (a
    // menu, the drawer, the command search) gives the focus back to its
    // trigger in a watcher of its own, which Vue runs after this one (React
    // runs a child's effects first).
    await nextTick();
    content.value?.querySelector<HTMLElement>("h1")?.focus();
});
// The steps of the breadcrumb before the page: plain text (the team, the
// item the page is under) and their separators. On a phone only the page is
// shown.
const trail = computed(() =>
    page.value.item.pages
        ? [team.value.name, page.value.item.title]
        : [team.value.name],
);

function navigate(id: string) {
    current.value = id;
}
function setTeam(next: Team) {
    team.value = next;
}
</script>

<template>
    <Sidebar.Provider>
        <Sidebar.Root variant="inset">
            <Sidebar.Header>
                <TeamSwitcher :team="team" @change="setTeam" />
            </Sidebar.Header>
            <Sidebar.Content>
                <NavGroups :current="current" @navigate="navigate" />
            </Sidebar.Content>
        </Sidebar.Root>
        <Sidebar.Inset :class="cn('@container', props.class)">
            <header class="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3">
                <Sidebar.Trigger />
                <Separator orientation="vertical" class="h-4" />
                <Breadcrumb.Root class="min-w-0 flex-1">
                    <Breadcrumb.List>
                        <template v-for="(step, index) in trail" :key="step">
                            <Breadcrumb.Item :class="index === 0 ? 'hidden @md:inline-flex' : undefined">{{ step }}</Breadcrumb.Item>
                            <Breadcrumb.Separator :class="index === 0 ? 'hidden @md:inline-flex' : undefined">
                                <ChevronRightIcon class="rtl:-scale-x-100" />
                            </Breadcrumb.Separator>
                        </template>
                        <Breadcrumb.Item>
                            <Breadcrumb.Page>{{ page.title }}</Breadcrumb.Page>
                        </Breadcrumb.Item>
                    </Breadcrumb.List>
                </Breadcrumb.Root>
                <CommandSearch @navigate="navigate" @team="setTeam" />
            </header>
            <div ref="content" class="flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6">
                <div class="flex flex-col gap-1">
                    <Text.Heading tabindex="-1" class="outline-none">{{ page.title }}</Text.Heading>
                    <p class="text-sm text-palette-accent/85">{{ team.name }} · {{ page.group.label }}</p>
                </div>
                <div class="grid gap-4 @xl:grid-cols-3">
                    <div :class="foundation.panel({ class: 'aspect-video' })" />
                    <div :class="foundation.panel({ class: 'aspect-video' })" />
                    <div :class="foundation.panel({ class: 'aspect-video' })" />
                </div>
                <div :class="foundation.panel({ class: 'min-h-64 flex-1' })" />
            </div>
        </Sidebar.Inset>
    </Sidebar.Provider>
</template>
