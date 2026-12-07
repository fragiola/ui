<script setup lang="ts">
import { ArchiveIcon, InboxIcon, type LucideIcon, SendIcon, StarIcon } from "@lucide/vue";
import { inMailbox, MAILBOXES, type MailboxId, type Message } from "#/blocks/communication-01/data";
import { menu } from "#/families/menu";

const ICONS: Record<MailboxId, LucideIcon> = {
    inbox: InboxIcon,
    starred: StarIcon,
    sent: SendIcon,
    archive: ArchiveIcon,
};

// The mailboxes, each with its unread count; the open one is the set's
// current item.
const props = defineProps<{ messages: readonly Message[]; mailbox: MailboxId }>();
const emit = defineEmits<{ mailboxChange: [mailbox: MailboxId] }>();

const unread = (id: MailboxId) => inMailbox(props.messages, id).filter((message) => message.unread).length;
</script>

<template>
    <ul class="flex flex-col gap-0.5">
        <li v-for="{ id, label } in MAILBOXES" :key="id">
            <button
                type="button"
                :aria-current="id === mailbox || undefined"
                :class="menu.navItem()"
                @click="emit('mailboxChange', id)"
            >
                <component :is="ICONS[id]" aria-hidden="true" />
                <span class="flex-1">{{ label }}</span>
                <span v-if="unread(id) > 0" class="text-xs tabular-nums text-palette-accent/85"
                    >{{ unread(id) }}<span class="sr-only"> unread</span></span
                >
            </button>
        </li>
    </ul>
</template>
