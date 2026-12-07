<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import AppShell from "#/blocks/application-shell-01/components/app-shell.vue";
import PagePlaceholder from "#/blocks/application-shell-01/components/page-placeholder.vue";
import { cn } from "#/lib/cn";

// Application Shell 01 — a sidebar that collapses to icons (its trigger,
// the rail or Ctrl/⌘+B), a header with the breadcrumb of the current page,
// the user menu at the foot of the column, and a drawer in its place on a
// narrow page. Choosing a page updates the breadcrumb and the title, which
// takes the focus. Mount it around the app's routes: `AppShell` draws the
// page in its default slot, which receives the current one.
//
// The one prop is `class`, the palette channel of the page beside the
// sidebar (`palette-surface-blue`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AppShell :class="cn(props.class)">
        <template #default="{ page }">
            <PagePlaceholder :page="page" />
        </template>
    </AppShell>
</template>
