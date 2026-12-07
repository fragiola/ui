<script setup lang="ts">
import { MenuIcon } from "@lucide/vue";
import { ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { NAV } from "#/blocks/application-shell-03/data";
import { menu } from "#/families/menu";
import { Drawer } from "#/ui/drawer";
import { Tooltip } from "#/ui/tooltip";

// The navigation on a narrow page (under 42rem): a menu button in the
// header opens a drawer from the top edge (the block axis, the same in
// either reading direction) with every page, the menus' pages under their
// label. Choosing one goes there (the `navigate` event) and closes the
// drawer, which gives the focus back to the button.
defineProps<{ current: string }>();
const emit = defineEmits<{ navigate: [page: string] }>();

const open = ref(false);
function go(id: string) {
    emit("navigate", id);
    open.value = false;
}
</script>

<template>
    <Tooltip.Root>
        <Drawer.Root v-model:open="open" swipe-direction="up">
            <Drawer.Trigger aria-label="Open navigation">
                <template #render="{ props: trigger, children }">
                    <Tooltip.Trigger :as="Clickable.Button" variant="icon" shape="square" v-bind="trigger">
                        <component :is="children" />
                    </Tooltip.Trigger>
                </template>
                <MenuIcon />
            </Drawer.Trigger>
            <Drawer.Portal>
                <Drawer.Backdrop />
                <Drawer.Viewport side="up">
                    <Drawer.Popup side="up">
                        <Drawer.Content>
                            <Drawer.Header>
                                <Drawer.Title>Navigation</Drawer.Title>
                                <Drawer.Description class="sr-only">Every page of the app.</Drawer.Description>
                            </Drawer.Header>
                            <Drawer.Body>
                                <nav aria-label="Main">
                                    <ul class="flex flex-col gap-1">
                                        <template v-for="entry in NAV" :key="entry.kind === 'link' ? entry.page.id : entry.label">
                                            <li v-if="entry.kind === 'link'">
                                                <button
                                                    type="button"
                                                    :aria-current="entry.page.id === current ? 'page' : undefined"
                                                    :class="menu.navItem()"
                                                    @click="go(entry.page.id)"
                                                >
                                                    {{ entry.page.title }}
                                                </button>
                                            </li>
                                            <li v-else class="flex flex-col gap-1 pt-2">
                                                <span :class="menu.label()">{{ entry.label }}</span>
                                                <ul class="flex flex-col gap-1">
                                                    <li v-for="page in entry.pages" :key="page.id">
                                                        <button
                                                            type="button"
                                                            :aria-current="page.id === current ? 'page' : undefined"
                                                            :class="menu.navItem()"
                                                            @click="go(page.id)"
                                                        >
                                                            {{ page.title }}
                                                        </button>
                                                    </li>
                                                </ul>
                                            </li>
                                        </template>
                                    </ul>
                                </nav>
                            </Drawer.Body>
                        </Drawer.Content>
                    </Drawer.Popup>
                </Drawer.Viewport>
            </Drawer.Portal>
        </Drawer.Root>
        <Tooltip.Content>Open navigation</Tooltip.Content>
    </Tooltip.Root>
</template>
