<script setup lang="ts">
import { Text } from "#/atoms/text";
import type { Page } from "#/blocks/application-shell-01/data";

// A page's title and description. The title is the page's `h1`, focusable
// from script (`tabindex="-1"`): the shell moves the focus to it when
// another page is chosen, so the keyboard lands on the news. (React's
// page-placeholder.tsx exports it beside PagePlaceholder; in Vue each
// component is its own file.)
defineProps<{ page: Page }>();
</script>

<template>
    <div class="flex flex-col gap-1">
        <Text.Heading tabindex="-1" class="outline-none">{{ page.title }}</Text.Heading>
        <p class="text-sm text-palette-accent/85">{{ page.description }}</p>
    </div>
</template>
