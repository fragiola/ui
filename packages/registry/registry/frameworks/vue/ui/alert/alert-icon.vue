<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Icon — the mark at the inline start, sized like the toast's. A palette
// class on it alone colours only the mark.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span
        data-slot="alert-icon"
        aria-hidden="true"
        :class="
            cn(
                'flex h-5 shrink-0 items-center text-palette-accent',
                `[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-icon`,
                props.class,
            )
        "
    ><slot /></span>
</template>
