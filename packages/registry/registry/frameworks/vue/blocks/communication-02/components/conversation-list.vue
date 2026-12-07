<script setup lang="ts">
import { Badge } from "#/atoms/badge";
import { formatTime, initials } from "#/blocks/communication-02/components/conversation-format";
import type { Conversation } from "#/blocks/communication-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Avatar } from "#/ui/avatar";

const item = cn(
    foundation.focusInset(),
    foundation.hover(),
    foundation.current(),
    "flex w-full items-center gap-3 rounded-md px-2 py-2 text-start text-sm transition-colors duration-150",
);

// The conversations: the person (a dot while they are online), the last
// message and its time, and how many are unread. The open one is the set's
// current item.
const props = defineProps<{
    conversations: readonly Conversation[];
    open: string | null;
}>();
const emit = defineEmits<{ open: [conversation: Conversation] }>();

const preview = (conversation: Conversation) => {
    const last = conversation.messages.at(-1);
    return last
        ? `${last.from ? "" : "You: "}${last.text || "Sent an attachment"}`
        : "No messages yet";
};
</script>

<template>
    <ul class="flex flex-col gap-0.5">
        <li v-for="conversation in props.conversations" :key="conversation.id">
            <button
                type="button"
                :aria-current="conversation.id === props.open || undefined"
                :class="item"
                @click="emit('open', conversation)"
            >
                <span aria-hidden="true" class="relative shrink-0">
                    <Avatar.Root>
                        <Avatar.Fallback>{{ initials(conversation.name) }}</Avatar.Fallback>
                    </Avatar.Root>
                    <span
                        v-if="conversation.online"
                        aria-hidden="true"
                        class="palette-green absolute end-0 bottom-0 size-2.5 rounded-full bg-palette-base"
                    />
                </span>
                <span class="flex min-w-0 flex-1 flex-col">
                    <span class="flex items-center gap-2">
                        <span class="flex-1 font-medium"
                            >{{ conversation.name
                            }}<span v-if="conversation.online" class="sr-only">, online</span></span
                        >
                        <span
                            v-if="conversation.messages.at(-1)"
                            class="shrink-0 text-xs text-palette-accent/85"
                            >{{ formatTime(conversation.messages.at(-1)!.sent) }}</span
                        >
                    </span>
                    <span class="flex items-center gap-2">
                        <span class="min-w-0 flex-1 break-words text-palette-accent/85">{{
                            preview(conversation)
                        }}</span>
                        <Badge v-if="conversation.unread > 0" variant="solid" class="palette-blue shrink-0 tabular-nums"
                            >{{ conversation.unread }}<span class="sr-only"> unread</span></Badge
                        >
                    </span>
                </span>
            </button>
        </li>
    </ul>
</template>
