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
import AppSidebar from "#/blocks/application-shell-01/components/app-sidebar.vue";
import {
    type Page,
    type PageId,
    pageOf,
    WORKSPACE,
} from "#/blocks/application-shell-01/data";
import { cn } from "#/lib/cn";
import { Breadcrumb } from "#/ui/breadcrumb";
import { Separator } from "#/ui/separator";
import { Sidebar } from "#/ui/sidebar";
import { Toast } from "#/ui/toast";

// The frame: the sidebar (it collapses to icons from its trigger, the rail
// or Ctrl/⌘+B, and is a drawer below 42rem), and beside it the page, under a
// header with the trigger and the breadcrumb of where you are. The shell
// keeps the current page; its default slot draws it (it receives `page`),
// so another block can live in this shell (Dashboard 01 does), and moves
// the focus to its `h1` when it changes. Its toasts (the user menu's) have
// their own provider and stack.
//
// `class` is the palette channel of the page (the Inset): a surface-tier
// palette replaces its floor. The sidebar stays raised.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
defineSlots<{ default(props: { page: Page }): unknown }>();

const current = ref<PageId>("overview");
const page = computed(() => pageOf(current.value));
// The focus follows the page: a new one moves it to its title, once the
// page is drawn. The first render moves nothing.
const content = shallowRef<HTMLDivElement | null>(null);
watch(current, async () => {
    // Once the whole update is done: an overlay the same choice closed (a
    // menu, the drawer, the command search) gives the focus back to its
    // trigger in a watcher of its own, which Vue runs after this one (React
    // runs a child's effects first).
    await nextTick();
    content.value?.querySelector<HTMLElement>("h1")?.focus();
});

function navigate(id: PageId) {
    current.value = id;
}
</script>

<template>
    <Toast.Provider>
        <Sidebar.Provider>
            <AppSidebar :current="current" @navigate="navigate" />
            <Sidebar.Inset :class="cn('@container', props.class)">
                <header class="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3">
                    <Sidebar.Trigger />
                    <Separator orientation="vertical" class="h-4" />
                    <Breadcrumb.Root>
                        <Breadcrumb.List>
                            <Breadcrumb.Item class="hidden @md:inline-flex">
                                <Breadcrumb.Link href="#overview" @click.prevent="navigate('overview')">{{ WORKSPACE.name }}</Breadcrumb.Link>
                            </Breadcrumb.Item>
                            <Breadcrumb.Separator class="hidden @md:inline-flex">
                                <ChevronRightIcon class="rtl:-scale-x-100" />
                            </Breadcrumb.Separator>
                            <Breadcrumb.Item>{{ page.section }}</Breadcrumb.Item>
                            <Breadcrumb.Separator>
                                <ChevronRightIcon class="rtl:-scale-x-100" />
                            </Breadcrumb.Separator>
                            <Breadcrumb.Item>
                                <Breadcrumb.Page>{{ page.title }}</Breadcrumb.Page>
                            </Breadcrumb.Item>
                        </Breadcrumb.List>
                    </Breadcrumb.Root>
                </header>
                <div ref="content" class="flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6">
                    <slot :page="page" />
                </div>
            </Sidebar.Inset>
        </Sidebar.Provider>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
