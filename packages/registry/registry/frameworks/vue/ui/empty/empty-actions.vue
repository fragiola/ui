<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Actions — the buttons under the header.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="empty-actions"
        :class="
            cn(
                'flex flex-wrap items-center justify-center gap-2',
                props.class,
            )
        "
    ><slot /></div>
</template>
