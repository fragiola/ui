<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Separator — a `line` rule between two solid buttons, which have no stroke
// to share.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="button-group-separator"
        aria-hidden="true"
        :class="
            cn(
                'shrink-0 self-stretch bg-palette-line',
                'group-data-[orientation=horizontal]/button-group:w-px',
                'group-data-[orientation=vertical]/button-group:h-px',
                props.class,
            )
        "
    />
</template>
