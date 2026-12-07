<script setup lang="ts">
import PageHeading from "#/blocks/application-shell-01/components/page-heading.vue";
import type { Page } from "#/blocks/application-shell-01/data";
import { foundation } from "#/families/foundation";

// Where a page's content goes: its heading and empty panels in the shape of
// a page. Replace it with the app's route.
defineProps<{ page: Page }>();
</script>

<template>
    <PageHeading :page="page" />
    <div class="grid gap-4 @xl:grid-cols-3">
        <div :class="foundation.panel({ class: 'aspect-video' })" />
        <div :class="foundation.panel({ class: 'aspect-video' })" />
        <div :class="foundation.panel({ class: 'aspect-video' })" />
    </div>
    <div :class="foundation.panel({ class: 'min-h-64 flex-1' })" />
</template>
