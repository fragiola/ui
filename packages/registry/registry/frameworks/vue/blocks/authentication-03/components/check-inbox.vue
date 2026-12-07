<script setup lang="ts">
import { MailCheckIcon } from "@lucide/vue";
import { type ComponentPublicInstance, onMounted, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { FeaturedIcon } from "#/ui/featured-icon";

// What a valid sign-up ends in: the address the link went to and a way
// back. Its heading takes the focus when it appears, so a keyboard or
// screen reader user lands on the news instead of on a button that is gone.
// The way back emits `back` (React's `onBack`).
const props = defineProps<{ email: string }>();
const emit = defineEmits<{ back: [] }>();
const heading = useTemplateRef<ComponentPublicInstance>("heading");
onMounted(() => (heading.value?.$el as HTMLElement | undefined)?.focus());
</script>

<template>
    <div class="flex flex-col items-center gap-4 px-6 text-center">
        <FeaturedIcon class="palette-green size-12">
            <MailCheckIcon />
        </FeaturedIcon>
        <Text.Heading ref="heading" :tabindex="-1" class="outline-none">Check your inbox</Text.Heading>
        <p class="text-sm text-palette-accent/85">
            We sent a link to <span class="font-medium text-palette-contrast">{{ props.email }}</span>. Open it to finish creating your account.
        </p>
        <Clickable.Button variant="outline" @click="emit('back')">Use another email</Clickable.Button>
    </div>
</template>
