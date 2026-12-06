<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { cn } from "#/lib/cn";

// Title — Text.Heading, an h3 by default (`text-lg`, `font-semibold`,
// `contrast`).
const props = withDefaults(
    defineProps<{ as?: "h1" | "h2" | "h3"; class?: HTMLAttributes["class"] }>(),
    { as: "h3" },
);
</script>

<template>
    <Text.Heading data-slot="empty-title" :as="props.as" :class="cn('leading-snug', props.class)"><slot /></Text.Heading>
</template>
