<script setup lang="ts">
import { ChevronRightIcon } from "@lucide/vue";
import { ref, useId, watch } from "vue";
import { GROUPS, pageOf } from "#/blocks/application-shell-02/data";
import { cn } from "#/lib/cn";
import { Sidebar, useSidebar } from "#/ui/sidebar";

// The sidebar's pages, two levels deep: a group folds from its label, and
// an item with pages under it opens them from its button. Each fold is a
// button with `aria-expanded` that controls the list it shows, so the
// keyboard and a screen reader reach it like any disclosure. Going to a
// page from elsewhere (the command search) unfolds the way to it. In the
// drawer, choosing a page closes it.
const props = defineProps<{ current: string }>();
const emit = defineEmits<{ navigate: [page: string] }>();

const chevron = (open: boolean) =>
    cn(
        "ms-auto transition-transform motion-reduce:transition-none rtl:-scale-x-100",
        open && "rotate-90 rtl:-rotate-90",
    );

const { isMobile, setOpenMobile } = useSidebar();
// The id of the list a fold controls.
const ids = useId();
const listId = (id: string) => `${ids}-${id}`;

const open = ref<ReadonlySet<string>>(
    (() => {
        const { item, group } = pageOf(props.current);
        return new Set(GROUPS.map((each) => each.id).concat(item.id, group.id));
    })(),
);
// A page chosen elsewhere: its group and its item unfold.
watch(
    () => props.current,
    (current) => {
        const { item, group } = pageOf(current);
        if (!open.value.has(item.id) || !open.value.has(group.id))
            open.value = new Set([...open.value, item.id, group.id]);
    },
);
function toggle(id: string) {
    const next = new Set(open.value);
    if (!next.delete(id)) next.add(id);
    open.value = next;
}
function go(page: string) {
    emit("navigate", page);
    if (isMobile.value) setOpenMobile(false);
}
</script>

<template>
    <nav aria-label="Main" class="flex flex-col gap-2">
        <Sidebar.Group v-for="group in GROUPS" :key="group.id">
            <Sidebar.GroupLabel
                as="button"
                type="button"
                :aria-expanded="open.has(group.id)"
                :aria-controls="listId(group.id)"
                @click="toggle(group.id)"
            >
                {{ group.label }}
                <ChevronRightIcon :class="chevron(open.has(group.id))" />
            </Sidebar.GroupLabel>
            <Sidebar.GroupContent :id="listId(group.id)" :hidden="!open.has(group.id)">
                <Sidebar.Menu>
                    <Sidebar.MenuItem v-for="item in group.items" :key="item.id">
                        <Sidebar.MenuButton
                            v-if="!item.pages"
                            :is-active="item.id === current"
                            :aria-current="item.id === current ? 'page' : undefined"
                            @click="go(item.id)"
                        >
                            <component :is="item.icon" />
                            <span>{{ item.title }}</span>
                        </Sidebar.MenuButton>
                        <template v-else>
                            <Sidebar.MenuButton
                                :aria-expanded="open.has(item.id)"
                                :aria-controls="listId(item.id)"
                                @click="toggle(item.id)"
                            >
                                <component :is="item.icon" />
                                <span>{{ item.title }}</span>
                                <ChevronRightIcon :class="chevron(open.has(item.id))" />
                            </Sidebar.MenuButton>
                            <Sidebar.MenuSub :id="listId(item.id)" :hidden="!open.has(item.id)">
                                <Sidebar.MenuSubItem v-for="page in item.pages" :key="page.id">
                                    <Sidebar.MenuSubButton
                                        as="button"
                                        type="button"
                                        :is-active="page.id === current"
                                        :aria-current="page.id === current ? 'page' : undefined"
                                        @click="go(page.id)"
                                    >
                                        <span>{{ page.title }}</span>
                                    </Sidebar.MenuSubButton>
                                </Sidebar.MenuSubItem>
                            </Sidebar.MenuSub>
                        </template>
                    </Sidebar.MenuItem>
                </Sidebar.Menu>
            </Sidebar.GroupContent>
        </Sidebar.Group>
    </nav>
</template>
