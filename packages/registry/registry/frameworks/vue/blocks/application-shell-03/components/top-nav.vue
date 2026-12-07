<script setup lang="ts">
import { NAV } from "#/blocks/application-shell-03/data";
import { NavigationMenu } from "#/ui/navigation-menu";

// The header's navigation, from 42rem: a link per page, and a menu for the
// pages under Projects and Reports, each with a line on what it is. The
// current page is the active link (`aria-current="page"`); choosing a page
// in a menu closes it. Each link goes to its page through the `navigate`
// event.
defineProps<{ current: string }>();
const emit = defineEmits<{ navigate: [page: string] }>();

function go(page: string, event: MouseEvent) {
    event.preventDefault();
    emit("navigate", page);
}
</script>

<template>
    <NavigationMenu.Root aria-label="Main">
        <NavigationMenu.List>
            <template v-for="entry in NAV" :key="entry.kind === 'link' ? entry.page.id : entry.label">
                <NavigationMenu.Item v-if="entry.kind === 'link'">
                    <NavigationMenu.Link
                        :href="`#${entry.page.id}`"
                        :active="entry.page.id === current"
                        :aria-current="entry.page.id === current ? 'page' : undefined"
                        class="px-3"
                        @click="go(entry.page.id, $event)"
                        >{{ entry.page.title }}</NavigationMenu.Link
                    >
                </NavigationMenu.Item>
                <NavigationMenu.Item v-else>
                    <NavigationMenu.Trigger>{{ entry.label }}</NavigationMenu.Trigger>
                    <NavigationMenu.Content>
                        <ul class="grid w-72 gap-1 p-1">
                            <li v-for="page in entry.pages" :key="page.id" class="flex flex-col gap-0.5 p-2">
                                <NavigationMenu.Link
                                    :href="`#${page.id}`"
                                    close-on-click
                                    :active="page.id === current"
                                    :aria-current="page.id === current ? 'page' : undefined"
                                    @click="go(page.id, $event)"
                                    >{{ page.title }}</NavigationMenu.Link
                                >
                                <p class="text-xs text-palette-accent/85">{{ page.description }}</p>
                            </li>
                        </ul>
                    </NavigationMenu.Content>
                </NavigationMenu.Item>
            </template>
        </NavigationMenu.List>
        <NavigationMenu.Portal>
            <NavigationMenu.Positioner side="bottom" align="start">
                <NavigationMenu.Popup>
                    <NavigationMenu.Viewport />
                </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
    </NavigationMenu.Root>
</template>
