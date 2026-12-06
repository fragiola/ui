<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { cn } from "#/lib/cn";

// Title — Text.Heading at h3 (`text-lg`, `font-semibold`, `contrast`); `as`
// sets another level.
const props = withDefaults(
    defineProps<{ as?: "h1" | "h2" | "h3"; class?: HTMLAttributes["class"] }>(),
    { as: "h3" },
);
</script>

<template>
    <Text.Heading data-slot="card-title" :as="props.as" :class="cn('leading-snug', props.class)"><slot /></Text.Heading>
</template>
