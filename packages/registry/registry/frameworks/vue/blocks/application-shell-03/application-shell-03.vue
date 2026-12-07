<script setup lang="ts">
import { computed, type HTMLAttributes, nextTick, ref, shallowRef, watch } from "vue";
import { Text } from "#/atoms/text";
import AccountMenu from "#/blocks/application-shell-03/components/account-menu.vue";
import MobileNav from "#/blocks/application-shell-03/components/mobile-nav.vue";
import Notifications from "#/blocks/application-shell-03/components/notifications.vue";
import TopNav from "#/blocks/application-shell-03/components/top-nav.vue";
import { pageOf } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Toast } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// Application Shell 03 — a top navigation: the header holds the app's mark,
// a navigation menu (links, and menus of the pages under them), the
// notifications popover and the avatar's menu. Under 42rem the navigation
// moves into a drawer behind a menu button. Choosing a page moves the focus
// to its title. Mount it around the app's routes.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const current = ref("home");
const page = computed(() => pageOf(current.value));
const content = shallowRef<HTMLElement | null>(null);
watch(current, async () => {
    // Once the whole update is done: an overlay the same choice closed (the
    // drawer, a menu) gives the focus back to its trigger in a watcher of
    // its own, which Vue runs after this one (React runs a child's effects
    // first).
    await nextTick();
    content.value?.querySelector<HTMLElement>("h1")?.focus();
});

function navigate(id: string) {
    current.value = id;
}
</script>

<template>
    <Toast.Provider>
        <div :class="cn('palette-surface @container flex min-h-full w-full flex-col bg-palette-base text-palette-contrast', props.class)">
            <header class="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3 @3xl:gap-6 @3xl:px-6">
                <div class="@2xl:hidden">
                    <MobileNav :current="current" @navigate="navigate" />
                </div>
                <span class="flex items-center gap-2 font-semibold">
                    <span aria-hidden="true" class="palette-neutral flex size-7 items-center justify-center rounded-md bg-palette-base text-sm text-palette-contrast">A</span>
                    Acme
                </span>
                <div class="hidden @2xl:block">
                    <TopNav :current="current" @navigate="navigate" />
                </div>
                <Tooltip.Provider>
                    <div class="ms-auto flex items-center gap-1">
                        <Notifications />
                        <AccountMenu @navigate="navigate" />
                    </div>
                </Tooltip.Provider>
            </header>
            <main ref="content" class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 @3xl:p-6">
                <div class="flex flex-col gap-1">
                    <Text.Heading tabindex="-1" class="outline-none">{{ page.title }}</Text.Heading>
                    <p class="text-sm text-palette-accent/85">{{ page.description }}</p>
                </div>
                <div class="grid gap-4 @xl:grid-cols-3">
                    <div :class="foundation.panel({ class: 'aspect-video' })" />
                    <div :class="foundation.panel({ class: 'aspect-video' })" />
                    <div :class="foundation.panel({ class: 'aspect-video' })" />
                </div>
                <div :class="foundation.panel({ class: 'min-h-64 flex-1' })" />
            </main>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
