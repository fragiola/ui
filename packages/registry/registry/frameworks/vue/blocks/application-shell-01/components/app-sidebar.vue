<script setup lang="ts">
import UserMenu from "#/blocks/application-shell-01/components/user-menu.vue";
import { NAV, type PageId, WORKSPACE } from "#/blocks/application-shell-01/data";
import { Sidebar, useSidebar } from "#/ui/sidebar";

// The column: the workspace's mark, the pages in their groups, the user
// menu at the foot. Collapsed to icons, each item shows its label in a
// tooltip; in the drawer (a narrow page), choosing a page closes it.
defineProps<{ current: PageId }>();
const emit = defineEmits<{ navigate: [page: PageId] }>();

const { isMobile, setOpenMobile } = useSidebar();

function go(page: PageId) {
    emit("navigate", page);
    if (isMobile.value) setOpenMobile(false);
}
</script>

<template>
    <Sidebar.Root collapsible="icon">
        <Sidebar.Header>
            <Sidebar.Menu>
                <Sidebar.MenuItem>
                    <Sidebar.MenuButton size="lg" :tooltip="WORKSPACE.name" @click="emit('navigate', 'overview')">
                        <span class="palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base font-semibold text-palette-contrast">{{ WORKSPACE.initial }}</span>
                        <span class="flex min-w-0 flex-col leading-tight">
                            <span class="truncate font-medium text-palette-contrast">{{ WORKSPACE.name }}</span>
                            <span class="truncate text-xs">{{ WORKSPACE.plan }}</span>
                        </span>
                    </Sidebar.MenuButton>
                </Sidebar.MenuItem>
            </Sidebar.Menu>
        </Sidebar.Header>
        <Sidebar.Content>
            <nav aria-label="Main" class="flex flex-col gap-2">
                <Sidebar.Group v-for="group in NAV" :key="group.label">
                    <Sidebar.GroupLabel>{{ group.label }}</Sidebar.GroupLabel>
                    <Sidebar.GroupContent>
                        <Sidebar.Menu>
                            <Sidebar.MenuItem v-for="page in group.pages" :key="page.id">
                                <Sidebar.MenuButton
                                    :is-active="page.id === current"
                                    :aria-current="page.id === current ? 'page' : undefined"
                                    :tooltip="page.title"
                                    @click="go(page.id)"
                                >
                                    <component :is="page.icon" />
                                    <span>{{ page.title }}</span>
                                </Sidebar.MenuButton>
                                <Sidebar.MenuBadge v-if="page.badge !== undefined">{{ page.badge }}<span class="sr-only"> new</span></Sidebar.MenuBadge>
                            </Sidebar.MenuItem>
                        </Sidebar.Menu>
                    </Sidebar.GroupContent>
                </Sidebar.Group>
            </nav>
        </Sidebar.Content>
        <Sidebar.Footer>
            <UserMenu @settings="go('settings')" />
        </Sidebar.Footer>
        <Sidebar.Rail />
    </Sidebar.Root>
</template>
