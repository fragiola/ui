<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Inset — the page beside the sidebar, the app's floor (palette-surface),
// and in the `inset` variant the card on the raised floor the wrapper
// paints. It reads the Root through the wrapper, not through `peer`, so a
// sidebar on the end side can come after it or before it in the markup.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <main data-slot="sidebar-inset" :class="cn([
                'palette-surface relative flex w-full min-w-0 flex-1 flex-col bg-palette-base',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:m-2',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:rounded-lg',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:border',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:border-palette-line',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset]]/sidebar-wrapper:shadow-sm',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset][data-side=start][data-state=expanded]]/sidebar-wrapper:ms-0',
                '@2xl/sidebar:group-has-[[data-slot=sidebar][data-variant=inset][data-side=end][data-state=expanded]]/sidebar-wrapper:me-0',
            ], props.class)"><slot /></main>
</template>
