<script setup lang="ts">
import { BellIcon } from "@lucide/vue";
import { ref } from "vue";
import { Clickable } from "#/atoms/clickable";
import { NOTICES } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { Avatar } from "#/ui/avatar";
import { Popover } from "#/ui/popover";
import { Tooltip } from "#/ui/tooltip";

// The bell and its popover: the latest notifications, the unread ones
// marked by a dot (and in their name, for a screen reader). Opening one
// marks it read; "Mark all as read" clears them all. The bell's name says
// how many are unread, and its dot is shown while any are.
const unread = ref<ReadonlySet<string>>(
    new Set(NOTICES.slice(0, 2).map((notice) => notice.id)),
);
function read(id: string) {
    const next = new Set(unread.value);
    next.delete(id);
    unread.value = next;
}
function readAll() {
    unread.value = new Set();
}

const row = foundation.hover({
    class: [
        foundation.focusInset(),
        "flex w-full items-start gap-3 rounded-md p-2 text-start",
    ],
});
</script>

<template>
    <Tooltip.Root>
        <Popover.Root>
            <Popover.Trigger :aria-label="unread.size ? `Notifications, ${unread.size} unread` : 'Notifications'">
                <template #render="{ props: trigger, children }">
                    <Tooltip.Trigger :as="Clickable.Button" variant="icon" shape="square" class="relative" v-bind="trigger">
                        <component :is="children" />
                    </Tooltip.Trigger>
                </template>
                <BellIcon />
                <span v-if="unread.size > 0" aria-hidden="true" class="palette-danger absolute end-1.5 top-1.5 size-2 rounded-full bg-palette-base" />
            </Popover.Trigger>
            <Popover.Content align="end" :side-offset="4" :show-close="false" class="w-80 max-w-[calc(100vw-2rem)] p-0">
                <div class="flex items-center justify-between gap-2 border-b border-palette-line p-3">
                    <Popover.Title>Notifications</Popover.Title>
                    <Clickable.Button variant="ghost" size="sm" :disabled="unread.size === 0" @click="readAll">Mark all as read</Clickable.Button>
                </div>
                <ul class="flex flex-col p-1">
                    <li v-for="notice in NOTICES" :key="notice.id">
                        <button type="button" :class="row" @click="read(notice.id)">
                            <Avatar.Root class="size-8">
                                <Avatar.Fallback>{{ notice.initials }}</Avatar.Fallback>
                            </Avatar.Root>
                            <span class="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                                <span><span class="font-medium">{{ notice.who }}</span> <span class="text-palette-accent/85">{{ notice.what }}</span></span>
                                <span class="text-xs text-palette-accent/85">{{ notice.when }}</span>
                            </span>
                            <template v-if="unread.has(notice.id)">
                                <span aria-hidden="true" class="palette-blue mt-1.5 size-2 shrink-0 rounded-full bg-palette-base" />
                                <span class="sr-only">, unread</span>
                            </template>
                        </button>
                    </li>
                </ul>
            </Popover.Content>
        </Popover.Root>
        <Tooltip.Content>Notifications</Tooltip.Content>
    </Tooltip.Root>
</template>
