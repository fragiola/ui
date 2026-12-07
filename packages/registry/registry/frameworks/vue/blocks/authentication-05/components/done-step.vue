<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import StepTitle from "#/blocks/authentication-05/components/step-title.vue";
import { Card } from "#/ui/card";
import { FeaturedIcon } from "#/ui/featured-icon";

// Step three: the password is set. `sign-in` (React's `onSignIn`) is where
// the app goes next (its sign-in route); here it starts the block over.
const emit = defineEmits<{ "sign-in": [] }>();
const titleId = useId();
</script>

<template>
    <Card.Header class="justify-items-center gap-4 text-center">
        <FeaturedIcon class="palette-green size-12">
            <CircleCheckIcon />
        </FeaturedIcon>
        <StepTitle :id="titleId" focus>Password reset</StepTitle>
        <Card.Description>Your password is changed. Sign in with the new one.</Card.Description>
        <Clickable.Button class="palette-neutral mt-2" @click="emit('sign-in')">Back to sign in</Clickable.Button>
    </Card.Header>
</template>
