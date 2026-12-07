<script setup lang="ts">
import { PaperclipIcon } from "@lucide/vue";
import { onMounted, useTemplateRef, watch } from "vue";
import { Badge } from "#/atoms/badge";
import { formatTime } from "#/blocks/communication-02/components/conversation-format";
import type { Conversation } from "#/blocks/communication-02/data";
import { cn } from "#/lib/cn";

const kilobytes = new Intl.NumberFormat("en", {
    notation: "compact",
    style: "unit",
    unit: "byte",
    unitDisplay: "narrow",
});

// The conversation's messages, oldest first: the reader's at the inline
// end on the neutral fill, the other person's at the start on `soft`, each
// with its attachments and time. While the other person types, a line says
// so (a polite live region, so a screen reader hears it too). The thread
// keeps its newest message in view.
const props = defineProps<{
    conversation: Conversation;
    typing: boolean;
}>();

const end = useTemplateRef<HTMLDivElement>("end");
// A new message or the typing line scrolls.
const scroll = () => end.value?.scrollIntoView({ block: "nearest" });
onMounted(scroll);
watch(() => [props.conversation.messages.length, props.typing], scroll, {
    flush: "post",
});
</script>

<template>
    <div class="flex flex-col gap-3">
        <ol aria-label="Messages" class="flex flex-col gap-3">
            <li
                v-for="message in props.conversation.messages"
                :key="message.id"
                :class="
                    cn(
                        'flex max-w-[85%] flex-col gap-1',
                        message.from === null ? 'items-end self-end' : 'items-start',
                    )
                "
            >
                <span class="sr-only">{{ message.from === null ? "You" : message.from }}:</span>
                <p
                    v-if="message.text"
                    :class="
                        cn(
                            'whitespace-pre-line break-words rounded-lg px-3 py-2 text-sm',
                            message.from === null
                                ? 'palette-neutral bg-palette-base text-palette-contrast'
                                : 'bg-palette-soft',
                        )
                    "
                >{{ message.text }}</p>
                <ul v-if="message.attachments.length > 0" aria-label="Attachments" class="flex flex-wrap gap-1">
                    <li v-for="file in message.attachments" :key="file.id" class="flex">
                        <Badge variant="outline" class="gap-1.5">
                            <PaperclipIcon aria-hidden="true" />
                            <span class="break-all">{{ file.name }}</span>
                            <span class="font-normal text-palette-accent/85">{{ kilobytes.format(file.size) }}</span>
                        </Badge>
                    </li>
                </ul>
                <span class="text-xs text-palette-accent/85">{{ formatTime(message.sent) }}</span>
            </li>
        </ol>
        <div aria-live="polite" class="min-h-5 text-xs">
            <span v-if="props.typing" class="flex items-center gap-2 text-palette-accent/85">
                <span aria-hidden="true" class="flex gap-0.5">
                    <span class="size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85" />
                    <span class="size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85" />
                    <span class="size-1.5 motion-safe:animate-pulse rounded-full bg-palette-accent/85" />
                </span
                >{{ props.conversation.name }} is typing…
            </span>
        </div>
        <div ref="end" />
    </div>
</template>
