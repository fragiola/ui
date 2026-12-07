<script setup lang="ts">
import { ArrowLeftIcon, CircleCheckIcon, InboxIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    computed,
    defineComponent,
    type HTMLAttributes,
    h,
    nextTick,
    type PropType,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
    watch,
} from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import MailboxNav from "#/blocks/communication-01/components/mailbox-nav.vue";
import type { Show } from "#/blocks/communication-01/components/message-format";
import MessageList from "#/blocks/communication-01/components/message-list.vue";
import MessageReader from "#/blocks/communication-01/components/message-reader.vue";
import { useNarrow } from "#/blocks/communication-01/components/use-narrow";
import {
    inMailbox,
    MAILBOXES,
    type MailboxId,
    ME,
    MESSAGES,
    type Message,
    sendReply,
} from "#/blocks/communication-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Splitter } from "#/ui/splitter";
import { Toast, type ToastData } from "#/ui/toast";

// Communication 01 — an inbox in three Splitter panes: the mailboxes, the
// mailbox's messages (a search and the All and Unread tabs), and the open
// message with its replies and a reply composer. Drag a rule, or Tab onto
// it and use the arrows; the mailboxes collapse. Opening a message marks
// it read; a reply lands in the thread and ends in a toast. Narrower than
// 860px the panes become one view at a time, with a way back.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

type Pane = "mailboxes" | "messages" | "message";

// The block's own queue, given to its Provider: the block adds toasts from
// its own setup, above the Provider it renders (React's Inbox sits inside
// it and reads it with `useToastManager`).
const toasts = Toast.createToastManager<ToastData>();
const root = useTemplateRef<HTMLDivElement>("root");
const narrow = useNarrow(root, 860);
const listTitle = useId();
// Replaced, never mutated (as React's state).
const messages = shallowRef<Message[]>(MESSAGES);
const mailbox = ref<MailboxId>("inbox");
const query = ref("");
const show = ref<Show>("all");
const openId = ref<string | null>(null);
// Narrow, the one pane shown; its heading takes the focus when it
// changes, so the keyboard lands on the new view.
const pane = ref<Pane>("messages");
const mailboxesHeading = useTemplateRef<ComponentPublicInstance>("mailboxesHeading");
const messagesHeading = useTemplateRef<ComponentPublicInstance>("messagesHeading");
const reader = useTemplateRef<InstanceType<typeof MessageReader>>("reader");
let moved = false;
const go = (next: Pane) => {
    moved = narrow.value;
    pane.value = next;
};
watch(pane, async (next) => {
    if (!moved) return;
    moved = false;
    await nextTick();
    if (next === "message") reader.value?.focus();
    else ((next === "mailboxes" ? mailboxesHeading : messagesHeading).value?.$el as HTMLElement | undefined)?.focus();
});

const label = computed(() => MAILBOXES.find((box) => box.id === mailbox.value)?.label ?? "Mailbox");
const shown = computed(() => inMailbox(messages.value, mailbox.value));
const open = computed(() => messages.value.find((message) => message.id === openId.value) ?? null);
const unread = computed(
    () => messages.value.filter((message) => message.mailbox === "inbox" && message.unread).length,
);

function openMessage(message: Message) {
    openId.value = message.id;
    messages.value = messages.value.map((one) => (one.id === message.id ? { ...one, unread: false } : one));
    go("message");
}

function changeMailbox(next: MailboxId) {
    mailbox.value = next;
    openId.value = null;
    go("messages");
}

async function reply(message: Message, body: string) {
    await sendReply(message.id, body);
    messages.value = messages.value.map((one) =>
        one.id === message.id
            ? {
                  ...one,
                  replies: [
                      ...one.replies,
                      {
                          id: `${one.id}-r${one.replies.length + 1}`,
                          from: ME,
                          body,
                          sent: new Date().toISOString().slice(0, 16),
                      },
                  ],
              }
            : one,
    );
    toasts.add({
        title: "Reply sent",
        description: `Your reply to ${message.from.name} is on its way.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}

// The panes' layout, the panes being its slots (written once, below):
// narrow, the one pane shown; wide, the three in a Splitter.
const Panes = defineComponent({
    props: {
        narrow: { type: Boolean, required: true },
        pane: { type: String as PropType<Pane>, required: true },
        reading: { type: Boolean, required: true },
    },
    setup(panes, { slots }) {
        const scroll = (padding: string, slot: Pane) =>
            h("div", { class: `h-full overflow-y-auto ${padding}` }, slots[slot]?.());
        return () =>
            panes.narrow
                ? h(
                      "div",
                      { class: "min-h-0 flex-1 overflow-y-auto" },
                      panes.pane === "mailboxes"
                          ? slots.mailboxes?.()
                          : panes.pane === "message" && panes.reading
                            ? slots.message?.()
                            : slots.messages?.(),
                  )
                : h("div", { class: foundation.panel({ class: "flex min-h-0 flex-1 overflow-hidden" }) }, [
                      h(Splitter.Group, { class: "h-full w-full" }, () => [
                          h(Splitter.Panel, { defaultSize: "12rem", minSize: "9rem", collapsible: true }, () =>
                              scroll("p-2", "mailboxes"),
                          ),
                          h(Splitter.Separator, { "aria-label": "Resize the mailboxes" }, () => h(Splitter.Grip)),
                          h(Splitter.Panel, { defaultSize: "21rem", minSize: "15rem" }, () =>
                              scroll("p-3", "messages"),
                          ),
                          h(Splitter.Separator, { "aria-label": "Resize the message list" }, () => h(Splitter.Grip)),
                          h(Splitter.Panel, { minSize: "16rem" }, () => scroll("p-4", "message")),
                      ]),
                  ]);
    },
});
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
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
                <Text.Heading>Mail</Text.Heading>
                <p class="text-sm text-palette-accent/85">{{
                    unread === 0 ? "No unread messages." : `${unread} unread in your inbox.`
                }}</p>
            </header>
            <Panes :narrow="narrow" :pane="pane" :reading="open !== null">
                <template #mailboxes>
                    <nav :aria-labelledby="`${listTitle}-boxes`" class="flex flex-col gap-3">
                        <Clickable.Button v-if="narrow" variant="ghost" size="sm" class="self-start" @click="go('messages')"
                            ><ArrowLeftIcon class="rtl:-scale-x-100" />{{ label }}</Clickable.Button
                        >
                        <Text.Heading
                            :id="`${listTitle}-boxes`"
                            ref="mailboxesHeading"
                            as="h2"
                            tabindex="-1"
                            class="px-2 text-base outline-none"
                            >Mailboxes</Text.Heading
                        >
                        <MailboxNav :messages="messages" :mailbox="mailbox" @mailbox-change="changeMailbox" />
                    </nav>
                </template>
                <template #messages>
                    <section :aria-labelledby="listTitle" class="flex flex-col gap-3">
                        <div class="flex items-center gap-2">
                            <Clickable.Button v-if="narrow" variant="outline" size="sm" @click="go('mailboxes')"
                                ><InboxIcon />Mailboxes</Clickable.Button
                            >
                            <Text.Heading
                                :id="listTitle"
                                ref="messagesHeading"
                                as="h2"
                                tabindex="-1"
                                class="text-base outline-none"
                                >{{ label }}</Text.Heading
                            >
                        </div>
                        <MessageList
                            :messages="shown"
                            :open="openId"
                            :query="query"
                            :show="show"
                            @query-change="(next: string) => (query = next)"
                            @show-change="(next: Show) => (show = next)"
                            @open="openMessage"
                        />
                    </section>
                </template>
                <template #message>
                    <MessageReader ref="reader" :message="open" @reply="reply">
                        <template v-if="narrow" #back>
                            <Clickable.Button variant="ghost" size="sm" class="self-start" @click="go('messages')"
                                ><ArrowLeftIcon class="rtl:-scale-x-100" />{{ label }}</Clickable.Button
                            >
                        </template>
                    </MessageReader>
                </template>
            </Panes>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
