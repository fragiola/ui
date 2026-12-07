<script setup lang="ts">
import { type HTMLAttributes, ref } from "vue";
import DoneStep from "#/blocks/authentication-05/components/done-step.vue";
import NewPasswordStep from "#/blocks/authentication-05/components/new-password-step.vue";
import RequestStep from "#/blocks/authentication-05/components/request-step.vue";
import { cn } from "#/lib/cn";
import { Card } from "#/ui/card";

type Step =
    | { name: "request"; moved: boolean }
    | { name: "set"; email: string }
    | { name: "done" };

// Authentication 05 — reset a password, one block with three states:
// request a link by email, set the new password (what the link opens), and
// the success view back to sign in. Each move gives the focus to the new
// step's heading. Mount it in the app's reset route; the app splits the
// steps across the email round trip with its own state.
//
// The one prop is `class`, the palette channel (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const step = ref<Step>({ name: "request", moved: false });
</script>

<template>
    <div
        :class="
            cn(
                'palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10',
                props.class,
            )
        "
    >
        <Card.Root class="w-full max-w-sm">
            <RequestStep
                v-if="step.name === 'request'"
                :focus="step.moved"
                @sent="(email: string) => (step = { name: 'set', email })"
            />
            <NewPasswordStep
                v-if="step.name === 'set'"
                :email="step.email"
                @back="step = { name: 'request', moved: true }"
                @done="step = { name: 'done' }"
            />
            <DoneStep v-if="step.name === 'done'" @sign-in="step = { name: 'request', moved: true }" />
        </Card.Root>
    </div>
</template>
