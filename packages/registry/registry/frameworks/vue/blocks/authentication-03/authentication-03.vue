<script setup lang="ts">
import { type HTMLAttributes, ref, useId } from "vue";
import CheckInbox from "#/blocks/authentication-03/components/check-inbox.vue";
import SignUpForm from "#/blocks/authentication-03/components/sign-up-form.vue";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";
import { Link } from "#/ui/link";
import { Toast } from "#/ui/toast";

// Authentication 03 — a sign-up card: name, email, a password with a live
// checklist of its rules, the terms and the other ways in. A valid submit
// turns the card into a check-your-inbox view, with a way back. Mount it in
// the app's sign-up route; it fills the height it is given and scrolls with
// the page when that is less than the card.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const titleId = useId();
const created = ref<string | null>(null);
</script>

<template>
    <Toast.Provider>
        <div
            :class="
                cn(
                    'palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10',
                    props.class,
                )
            "
        >
            <Card.Root class="w-full max-w-sm">
                <CheckInbox v-if="created" :email="created" @back="created = null" />
                <template v-else>
                    <Card.Header>
                        <Card.Title :id="titleId" as="h1">Create your account</Card.Title>
                        <Card.Description>Start with your name and work email.</Card.Description>
                    </Card.Header>
                    <Card.Content>
                        <SignUpForm :labelled-by="titleId" @created="(email: string) => (created = email)" />
                    </Card.Content>
                    <Card.Footer class="justify-center text-sm">
                        <p class="text-palette-accent/85">Already have an account? <Link href="#sign-in">Sign in</Link></p>
                    </Card.Footer>
                </template>
            </Card.Root>
        </div>
        <Toast.Template.Simple />
    </Toast.Provider>
</template>
