<script setup lang="ts">
import { useId } from "vue";
import { Text } from "#/atoms/text";
import type { SectionId } from "#/blocks/settings-01/components/sections";

// One section of the settings: its heading (where the nav moves the focus)
// and a sentence, then its cards. The nav finds it by `data-section`.
const props = defineProps<{
    id: SectionId;
    title: string;
    description: string;
}>();
const titleId = useId();
</script>

<template>
    <section :data-section="props.id" :aria-labelledby="titleId" class="flex scroll-mt-1 flex-col gap-4">
        <div class="flex flex-col gap-1">
            <Text.Heading :id="titleId" as="h2" tabindex="-1" class="outline-none">{{ props.title }}</Text.Heading>
            <p class="text-sm text-palette-accent/85">{{ props.description }}</p>
        </div>
        <slot />
    </section>
</template>
