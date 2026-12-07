<script setup lang="ts">
import { CircleCheckIcon } from "@lucide/vue";
import { type ComponentPublicInstance, onMounted, useTemplateRef } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import { FeaturedIcon } from "#/ui/featured-icon";

// What a verified code ends in. Its heading takes the focus when it
// appears, so the keyboard lands on the news. `continue` (React's
// `onContinue`) is where the app moves on (its next route); here it starts
// the block over.
const props = defineProps<{ email: string }>();
const emit = defineEmits<{ continue: [] }>();
const heading = useTemplateRef<ComponentPublicInstance>("heading");
onMounted(() => (heading.value?.$el as HTMLElement | undefined)?.focus());
</script>

<template>
    <div class="flex flex-col items-center gap-4 px-6 text-center">
        <FeaturedIcon class="palette-green size-12">
            <CircleCheckIcon />
        </FeaturedIcon>
        <Text.Heading ref="heading" :tabindex="-1" class="outline-none">Email verified</Text.Heading>
        <p class="text-sm text-palette-accent/85"><span class="font-medium text-palette-contrast">{{ props.email }}</span> is confirmed. You can use it to sign in.</p>
        <Clickable.Button class="palette-neutral" @click="emit('continue')">Continue</Clickable.Button>
    </div>
</template>
