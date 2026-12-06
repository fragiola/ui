<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Kbd — one key (`<kbd>`): the keyboard-hint type on a key cap, a `line`
// stroke around a `soft` adornment, its text in `accent`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <kbd
        data-slot="kbd"
        :class="
            cn(
                'inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-1',
                'rounded-sm border border-palette-line bg-palette-soft px-1',
                'font-sans text-xs font-medium text-palette-accent select-none',
                `[&_svg:not([class*='size-'])]:size-icon-xs`,
                props.class,
            )
        "
        ><slot
    /></kbd>
</template>
