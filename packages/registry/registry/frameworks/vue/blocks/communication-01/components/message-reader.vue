<script setup lang="ts">
import { MailOpenIcon } from "@lucide/vue";
import { type ComponentPublicInstance, defineComponent, h, type PropType, useId, useTemplateRef } from "vue";
import { Text } from "#/atoms/text";
import { formatWhen } from "#/blocks/communication-01/components/message-format";
import ReplyComposer from "#/blocks/communication-01/components/reply-composer.vue";
import type { Message, Person } from "#/blocks/communication-01/data";
import { Avatar } from "#/ui/avatar";
import { Empty } from "#/ui/empty";
import { Separator } from "#/ui/separator";

const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2);

// Who wrote it and when, above the message and each reply.
const Sender = defineComponent({
    props: {
        from: { type: Object as PropType<Person>, required: true },
        sent: { type: String, required: true },
    },
    setup(sender) {
        return () =>
            h("div", { class: "flex items-center gap-3" }, [
                h(Avatar.Root, { "aria-hidden": "true" }, () => h(Avatar.Fallback, null, () => initials(sender.from.name))),
                h("div", { class: "flex min-w-0 flex-1 flex-col" }, [
                    h("span", { class: "text-sm font-medium" }, sender.from.name),
                    h("span", { class: "break-all text-xs text-palette-accent/85" }, sender.from.email),
                ]),
                h("span", { class: "shrink-0 text-xs text-palette-accent/85" }, formatWhen(sender.sent)),
            ]);
    },
});

// The open message: its subject (the heading, focusable so a narrow view
// can move the keyboard to it: `focus()`, exposed), its sender and text,
// the replies so far, and the reply composer. Nothing open, it says how to
// open one. React's `back` is the `#back` slot; `@reply` is a function prop
// (`onReply`) the composer awaits.
const props = defineProps<{
    message: Message | null;
    onReply: (message: Message, body: string) => Promise<void>;
}>();
defineSlots<{ back?: () => unknown }>();

const subjectId = useId();
const heading = useTemplateRef<ComponentPublicInstance>("heading");
// The composer's send, for the message open when it was written.
async function reply(body: string) {
    if (props.message) await props.onReply(props.message, body);
}

defineExpose({
    focus: () => (heading.value?.$el as HTMLElement | undefined)?.focus(),
});
</script>

<template>
    <Empty.Root v-if="!message" class="h-full">
        <Empty.Header>
            <Empty.Icon>
                <MailOpenIcon />
            </Empty.Icon>
            <Empty.Title>No message open</Empty.Title>
            <Empty.Description>Choose a message to read it here.</Empty.Description>
        </Empty.Header>
    </Empty.Root>
    <article v-else :aria-labelledby="subjectId" class="flex flex-col gap-4">
        <slot name="back" />
        <Text.Heading :id="subjectId" ref="heading" as="h2" tabindex="-1" class="text-lg outline-none">{{
            message.subject
        }}</Text.Heading>
        <Sender :from="message.from" :sent="message.sent" />
        <div class="flex flex-col gap-3 text-sm">
            <!-- the paragraphs never move: their place keys them -->
            <p v-for="(paragraph, index) in message.body" :key="index">{{ paragraph }}</p>
        </div>
        <ol v-if="message.replies.length > 0" aria-label="Replies" class="flex flex-col gap-4">
            <li v-for="reply in message.replies" :key="reply.id" class="flex flex-col gap-3">
                <Separator />
                <Sender :from="reply.from" :sent="reply.sent" />
                <p class="whitespace-pre-line text-sm">{{ reply.body }}</p>
            </li>
        </ol>
        <Separator />
        <ReplyComposer :key="message.id" :to="message.from.name" @send="reply" />
    </article>
</template>
