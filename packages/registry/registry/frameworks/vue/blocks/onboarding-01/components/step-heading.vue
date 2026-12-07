<script setup lang="ts">
import { Text } from "#/atoms/text";

// A step's heading and its sentence. The wizard moves the focus to it when
// the step changes (`data-step-heading`), so a screen reader reads where it
// is.
const props = defineProps<{
    index: number;
    id: string;
    title: string;
    description: string;
}>();
</script>

<template>
    <div class="flex flex-col gap-1">
        <Text.Heading
            :id="props.id"
            as="h2"
            :data-step-heading="props.index"
            :tabindex="-1"
            class="outline-none"
        >
            {{ props.title }}
        </Text.Heading>
        <p class="text-sm text-palette-accent/85">{{ props.description }}</p>
    </div>
</template>
