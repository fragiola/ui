<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// TabSetHeader — the bar above a tabset's content, not a primitive: the
// place for the tab list, the overflow trigger and the actions.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="dockable-tabset-header" :class="cn(dock.header(), props.class)">
        <slot />
    </div>
</template>
