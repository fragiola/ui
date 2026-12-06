<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Footer — the totals band.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <tfoot
        data-slot="table-footer"
        :class="
            cn(
                'border-t border-palette-line bg-palette-soft font-medium',
                props.class,
            )
        "
    ><slot /></tfoot>
</template>
