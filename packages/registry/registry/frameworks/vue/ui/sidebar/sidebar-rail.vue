<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { useSidebar } from "./sidebar-provider.vue";

// Rail — a 16px hit area straddling the sidebar's inner edge, with a
// hairline on hover. Out of the tab order: the Trigger is the keyboard path.
// Off canvas, it moves fully onto the page, at the edge the sidebar comes
// back from. It exists only on the desktop column (the one Root with
// `data-state`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const { toggleSidebar } = useSidebar();
</script>

<template>
    <button
        type="button"
        data-slot="sidebar-rail"
        aria-label="Toggle Sidebar"
        tabindex="-1"
        title="Toggle Sidebar"
        :class="
            cn(
                'visible absolute inset-y-0 z-20 hidden w-4 cursor-ew-resize outline-none',
                'group-data-[state]/sidebar:block',
                'after:absolute after:inset-y-0 after:inset-x-[calc(50%-1px)] after:transition-colors after:duration-150 hover:after:bg-palette-line',
                'group-data-[side=start]/sidebar:-end-2 group-data-[side=end]/sidebar:-start-2',
                'group-data-[collapsible=offcanvas]/sidebar:group-data-[side=start]/sidebar:-end-4',
                'group-data-[collapsible=offcanvas]/sidebar:group-data-[side=end]/sidebar:-start-4',
                props.class,
            )
        "
        @click="toggleSidebar"
    />
</template>
