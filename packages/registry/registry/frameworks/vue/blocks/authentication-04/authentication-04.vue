<script setup lang="ts">
import { CircleCheckIcon, MailIcon } from "@lucide/vue";
import { type HTMLAttributes, ref, useId } from "vue";
import ChangeEmailDialog from "#/blocks/authentication-04/components/change-email-dialog.vue";
import ResendButton from "#/blocks/authentication-04/components/resend-button.vue";
import Verified from "#/blocks/authentication-04/components/verified.vue";
import VerifyForm from "#/blocks/authentication-04/components/verify-form.vue";
import { DEFAULT_EMAIL, sendCode } from "#/blocks/authentication-04/data";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { FeaturedIcon } from "#/ui/featured-icon";
import { Toast, type ToastData } from "#/ui/toast";

// Authentication 04 — verify an email: the six-digit code that was sent,
// a resend button behind its countdown, and a dialog to change the address
// (a new address sends a new code, clears the slots and restarts the
// countdown). A whole code ends in a verified view. Mount it after sign-up.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

// The queue, made here and handed to the Provider (one SFC: the block has
// no inner component to read it from inside).
const toasts = Toast.createToastManager<ToastData>();
const titleId = useId();
const email = ref(DEFAULT_EMAIL);
const verified = ref(false);
// A new round (another address, or another code): the slots clear and
// the countdown starts over.
const round = ref(0);

async function send(to: string, title: string) {
    await sendCode(to);
    toasts.add({
        title,
        description: `Check ${to} for a new code.`,
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}

function restart() {
    verified.value = false;
    round.value += 1;
}

function changeEmail(next: string) {
    email.value = next;
    round.value += 1;
    send(next, "Email changed");
}
</script>

<template>
    <Toast.Provider :toast-manager="toasts">
        <div
            :class="
                cn(
                    'palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10',
                    props.class,
                )
            "
        >
            <Card.Root class="w-full max-w-sm">
                <Verified v-if="verified" :email="email" @continue="restart" />
                <template v-else>
                    <Card.Header class="justify-items-center text-center">
                        <FeaturedIcon class="mb-2 size-12">
                            <MailIcon />
                        </FeaturedIcon>
                        <Card.Title :id="titleId" as="h1">Check your email</Card.Title>
                        <Card.Description>Enter the code we sent to <span class="font-medium text-palette-contrast">{{ email }}</span>.</Card.Description>
                    </Card.Header>
                    <Card.Content>
                        <VerifyForm :key="round" :labelled-by="titleId" @verified="verified = true" />
                    </Card.Content>
                    <Card.Footer class="flex-wrap justify-center">
                        <ResendButton :key="round" @resend="send(email, 'Code sent')" />
                        <ChangeEmailDialog :email="email" @change="changeEmail" />
                    </Card.Footer>
                </template>
            </Card.Root>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
