<script setup lang="ts">
import { MailIcon } from "@lucide/vue";
import { computed } from "vue";
import { formatWhen, type Show } from "#/blocks/communication-01/components/message-format";
import type { Message } from "#/blocks/communication-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Empty } from "#/ui/empty";
import { Field } from "#/ui/field";
import { SearchField } from "#/ui/search-field";
import { Tabs } from "#/ui/tabs";

/** A message's first line, cut at a word to about 80 characters. */
function preview(message: Message): string {
    const line = message.body.find((one) => one.length > 20) ?? "";
    if (line.length <= 80) return line;
    return `${line.slice(0, line.lastIndexOf(" ", 80))}…`;
}

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-start text-sm transition-colors duration-150",
);

// A mailbox's messages: the search (sender, subject or text), the All and
// Unread tabs, then one button per message, its sender, time, subject and
// first line; an unread one is marked (a dot, and "unread" for a screen
// reader). The open message is the set's current item.
const props = defineProps<{
    messages: readonly Message[];
    open: string | null;
    query: string;
    show: Show;
}>();
const emit = defineEmits<{
    queryChange: [query: string];
    showChange: [show: Show];
    open: [message: Message];
}>();

const text = computed(() => {
    const { query } = props;
    return query.trim().toLowerCase();
});
const found = computed(() =>
    props.messages.filter(
        (message) =>
            !text.value ||
            message.from.name.toLowerCase().includes(text.value) ||
            message.subject.toLowerCase().includes(text.value) ||
            message.body.some((line) => line.toLowerCase().includes(text.value)),
    ),
);
// Each tab's panel and its messages.
const panels = computed(() => [
    { value: "all", shown: found.value },
    {
        value: "unread",
        // the open message stays while it is read
        shown: found.value.filter((message) => message.unread || message.id === props.open),
    },
]);
</script>

<template>
    <div class="flex flex-col gap-3">
        <Field.Row>
            <SearchField.Root :value="query" @update:value="(value: string) => emit('queryChange', value)">
                <SearchField.Icon />
                <SearchField.Input aria-label="Search mail" placeholder="Search mail…" />
                <SearchField.ClearButton aria-label="Clear search" />
            </SearchField.Root>
        </Field.Row>
        <Tabs.Root :value="show" @update:value="(value: string) => emit('showChange', value as Show)">
            <Tabs.List>
                <Tabs.Tab value="all">All</Tabs.Tab>
                <Tabs.Tab value="unread">Unread</Tabs.Tab>
                <Tabs.Indicator />
            </Tabs.List>
            <Tabs.Panel v-for="panel in panels" :key="panel.value" :value="panel.value">
                <Empty.Root v-if="panel.shown.length === 0">
                    <Empty.Header>
                        <Empty.Icon>
                            <MailIcon />
                        </Empty.Icon>
                        <Empty.Title>No messages</Empty.Title>
                        <Empty.Description>{{
                            text ? "Nothing matches this search." : "You are all caught up."
                        }}</Empty.Description>
                    </Empty.Header>
                </Empty.Root>
                <ul v-else class="flex flex-col gap-0.5">
                    <li v-for="message in panel.shown" :key="message.id">
                        <button
                            type="button"
                            :aria-current="message.id === open || undefined"
                            :class="item"
                            @click="emit('open', message)"
                        >
                            <span class="flex items-center gap-2">
                                <span
                                    v-if="message.unread"
                                    aria-hidden="true"
                                    class="palette-blue size-2 shrink-0 rounded-full bg-palette-base"
                                />
                                <span :class="cn('flex-1', message.unread && 'font-semibold')"
                                    >{{ message.from.name
                                    }}<span v-if="message.unread" class="sr-only">, unread</span></span
                                >
                                <span class="shrink-0 text-xs text-palette-accent/85">{{ formatWhen(message.sent) }}</span>
                            </span>
                            <span class="font-medium">{{ message.subject }}</span>
                            <span class="text-palette-accent/85">{{ preview(message) }}</span>
                        </button>
                    </li>
                </ul>
            </Tabs.Panel>
        </Tabs.Root>
    </div>
</template>
