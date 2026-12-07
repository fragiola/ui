<script setup lang="ts">
import { ArrowLeftIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    type HTMLAttributes,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
    watch,
} from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import Composer from "#/blocks/communication-02/components/composer.vue";
import { initials } from "#/blocks/communication-02/components/conversation-format";
import ConversationList from "#/blocks/communication-02/components/conversation-list.vue";
import MessageThread from "#/blocks/communication-02/components/message-thread.vue";
import { useNarrow } from "#/blocks/communication-02/components/use-narrow";
import {
    type Attachment,
    awaitReply,
    CONVERSATIONS,
    type Conversation,
    sendMessage,
} from "#/blocks/communication-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";
import { Tooltip } from "#/ui/tooltip";

// Communication 02 — a chat: the conversations beside the open one's
// thread and composer. Enter sends, Shift+Enter starts a new line, the
// paperclip attaches files as chips; after a message the other person
// types (the indicator) and answers. Opening a conversation reads it.
// Narrower than 720px the list and the thread are one view at a time, with
// a way back. Everything runs on the fixtures in `data.ts`.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const root = useTemplateRef<HTMLDivElement>("root");
const narrow = useNarrow(root, 720);
const listTitle = useId();
const threadTitle = useId();
// Replaced, never mutated (as React's state): a reply reads the
// conversation as it was when the message was sent.
const conversations = shallowRef<Conversation[]>(CONVERSATIONS);
const openId = ref<string>(CONVERSATIONS[0]?.id ?? "");
const typing = ref<string | null>(null);
// Narrow, whether the thread is shown instead of the list; the view's
// heading takes the focus when it changes.
const reading = ref(false);
const listHeading = useTemplateRef<ComponentPublicInstance>("listHeading");
const threadHeading = useTemplateRef<ComponentPublicInstance>("threadHeading");
let moved = false;
watch(reading, async () => {
    if (!moved) return;
    moved = false;
    await nextTick();
    const heading = (reading.value ? threadHeading : listHeading).value;
    (heading?.$el as HTMLElement | undefined)?.focus();
});
// The other people's pending answers, cancelled if the block goes away.
const pending: (() => void)[] = [];
let mounted = true;
onBeforeUnmount(() => {
    mounted = false;
    for (const cancel of pending) cancel();
});

const open = computed(() => conversations.value.find((one) => one.id === openId.value));
const unread = computed(() => conversations.value.reduce((sum, one) => sum + one.unread, 0));

const summary = computed(() =>
    unread.value === 0
        ? "You are all caught up."
        : `${unread.value} unread ${unread.value === 1 ? "message" : "messages"}.`,
);

const update = (id: string, change: (one: Conversation) => Conversation) => {
    conversations.value = conversations.value.map((one) => (one.id === id ? change(one) : one));
};

const openConversation = (conversation: Conversation) => {
    openId.value = conversation.id;
    update(conversation.id, (one) => ({ ...one, unread: 0 }));
    moved = narrow.value;
    reading.value = true;
};

// The first conversation is open from the start: it is read.
onMounted(() => {
    if (openId.value) update(openId.value, (one) => ({ ...one, unread: 0 }));
});

async function send(text: string, attachments: Attachment[]) {
    const conversation = open.value;
    if (!conversation) return;
    const id = conversation.id;
    const now = () => new Date().toISOString().slice(0, 16);
    update(id, (one) => ({
        ...one,
        messages: [
            ...one.messages,
            {
                id: `${id}-${one.messages.length + 1}`,
                from: null,
                text,
                sent: now(),
                attachments,
            },
        ],
    }));
    await sendMessage(id, text, attachments);
    if (!mounted) return;
    pending.push(
        awaitReply(
            conversation,
            () => {
                typing.value = id;
            },
            (answer) => {
                if (typing.value === id) typing.value = null;
                // The open conversation when the answer lands (it may have
                // changed), and whether it is on screen then (narrow, the
                // list may be shown instead).
                const showing = id === openId.value && (!narrow.value || reading.value);
                update(id, (one) => ({
                    ...one,
                    unread: showing ? 0 : one.unread + 1,
                    messages: [
                        ...one.messages,
                        {
                            id: `${id}-${one.messages.length + 1}`,
                            from: one.name,
                            text: answer,
                            sent: now(),
                            attachments: [],
                        },
                    ],
                }));
            },
        ),
    );
}

function back() {
    moved = true;
    reading.value = false;
}
</script>

<template>
    <div
        ref="root"
        :class="
            cn(
                'palette-surface flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6',
                props.class,
            )
        "
    >
        <header class="flex flex-col gap-1">
            <Text.Heading>Chat</Text.Heading>
            <p class="text-sm text-palette-accent/85">{{ summary }}</p>
        </header>
        <div :class="foundation.panel({ class: 'flex min-h-0 flex-1 overflow-hidden' })">
            <div
                v-if="!narrow || !(reading && open)"
                :class="
                    narrow
                        ? 'flex-1 overflow-y-auto p-2'
                        : 'w-72 shrink-0 overflow-y-auto border-e border-palette-line p-2'
                "
            >
                <nav :aria-labelledby="listTitle" class="flex flex-col gap-3">
                    <Text.Heading :id="listTitle" ref="listHeading" as="h2" tabindex="-1" class="px-2 text-base outline-none"
                        >Conversations</Text.Heading
                    >
                    <ConversationList
                        :conversations="conversations"
                        :open="narrow ? null : openId"
                        @open="openConversation"
                    />
                </nav>
            </div>
            <div v-if="!narrow || (reading && open)" class="min-w-0 flex-1">
                <section v-if="open" :aria-labelledby="threadTitle" class="flex h-full min-h-0 flex-col">
                    <header class="flex items-center gap-3 border-b border-palette-line p-3">
                        <Tooltip.Root v-if="narrow">
                            <Tooltip.Trigger
                                :as="Clickable.Button"
                                variant="ghost"
                                shape="square"
                                size="sm"
                                aria-label="Back to conversations"
                                @click="back"
                            >
                                <ArrowLeftIcon class="rtl:-scale-x-100" />
                            </Tooltip.Trigger>
                            <Tooltip.Content>Back to conversations</Tooltip.Content>
                        </Tooltip.Root>
                        <Avatar.Root aria-hidden="true">
                            <Avatar.Fallback>{{ initials(open.name) }}</Avatar.Fallback>
                        </Avatar.Root>
                        <div class="flex flex-col">
                            <Text.Heading
                                :id="threadTitle"
                                ref="threadHeading"
                                as="h2"
                                tabindex="-1"
                                class="text-base outline-none"
                                >{{ open.name }}</Text.Heading
                            >
                            <span class="text-xs text-palette-accent/85">{{ open.online ? "Online" : "Offline" }}</span>
                        </div>
                    </header>
                    <div class="min-h-0 flex-1 overflow-y-auto p-3">
                        <MessageThread :conversation="open" :typing="typing === open.id" />
                    </div>
                    <div class="border-t border-palette-line p-3">
                        <Composer :key="open.id" :to="open.name" @send="send" />
                    </div>
                </section>
            </div>
        </div>
    </div>
</template>
