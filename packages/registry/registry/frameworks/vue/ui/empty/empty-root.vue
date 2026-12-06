<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Root — a centred column that draws no box, so it sits in a Card, a panel
// or straight on the floor.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="empty"
        :class="
            cn(
                'flex min-w-0 flex-1 flex-col items-center justify-center gap-6',
                'p-6 text-center text-sm text-balance text-palette-contrast',
                props.class,
            )
        "
    ><slot /></div>
</template>
