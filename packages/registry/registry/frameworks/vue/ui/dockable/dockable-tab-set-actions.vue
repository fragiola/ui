<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { dock } from "#/families/dock";
import { cn } from "#/lib/cn";

// TabSetActions — the header's buttons, after the tab list and the overflow
// trigger.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="dockable-tabset-actions" :class="cn(dock.actions(), props.class)">
        <slot />
    </div>
</template>
