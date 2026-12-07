<script setup lang="ts">
import { CircleCheckIcon, LaptopIcon, SmartphoneIcon } from "@lucide/vue";
import { type ComponentPublicInstance, computed, ref, useId, useTemplateRef } from "vue";
import { Badge } from "#/atoms/badge";
import { Clickable } from "#/atoms/clickable";
import { revokeSession, SESSIONS } from "#/blocks/settings-01/data";
import { Card } from "#/ui/card";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// The devices signed in to the account, this one marked current. Revoke
// signs one out (`revokeSession`) and removes its row; "Sign out of other
// sessions" revokes every one but this. The focus goes to the card's title
// once the row that held it is gone.
const toasts = Toast.useToastManager<ToastData>();
const id = useId();
const title = useTemplateRef<ComponentPublicInstance>("title");
const sessions = ref(SESSIONS);
const pending = ref<string>();
const others = computed(() => sessions.value.filter((session) => !session.current));
const othersKey = computed(() => others.value.map((session) => session.id).join());

async function revoke(ids: string[], what: string) {
    pending.value = ids.join();
    await Promise.all(ids.map(revokeSession));
    pending.value = undefined;
    sessions.value = sessions.value.filter((session) => !ids.includes(session.id));
    (title.value?.$el as HTMLElement | undefined)?.focus();
    toasts.add({
        title: "Signed out",
        description: `${what} no longer has access.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <Card.Root>
        <Card.Header>
            <Card.Title :id="`${id}-title`" ref="title" tabindex="-1" class="outline-none">Sessions</Card.Title>
            <Card.Description>Sign out of the devices you do not recognise.</Card.Description>
        </Card.Header>
        <Card.Content>
            <ul :aria-labelledby="`${id}-title`" class="flex flex-col gap-3">
                <li v-for="session in sessions" :key="session.id" class="flex items-center gap-3">
                    <component
                        :is="session.kind === 'phone' ? SmartphoneIcon : LaptopIcon"
                        aria-hidden="true"
                        class="size-icon shrink-0 text-palette-accent/85"
                    />
                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="font-medium break-words">{{ session.device }} · {{ session.place }}</span>
                        <span class="text-xs text-palette-accent/85">{{ session.seen }}</span>
                    </span>
                    <Badge v-if="session.current" variant="soft" class="palette-green">This device</Badge>
                    <Clickable.Button
                        v-else
                        variant="outline"
                        size="sm"
                        :disabled="pending !== undefined"
                        :aria-label="`Revoke ${session.device}`"
                        @click="revoke([session.id], session.device)"
                    >
                        <Spinner v-if="pending === session.id" aria-hidden />Revoke
                    </Clickable.Button>
                </li>
            </ul>
        </Card.Content>
        <Card.Footer v-if="others.length > 1" class="justify-end">
            <Clickable.Button
                variant="ghost"
                size="sm"
                :disabled="pending !== undefined"
                @click="
                    revoke(
                        others.map((session) => session.id),
                        'Every other device',
                    )
                "
            >
                <Spinner v-if="pending === othersKey" aria-hidden />Sign out of other sessions
            </Clickable.Button>
        </Card.Footer>
    </Card.Root>
</template>
