<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Cell — a body cell, secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <td
        data-slot="table-cell"
        :class="
            cn(
                'p-3 align-middle text-palette-accent/85',
                props.class,
            )
        "
    ><slot /></td>
</template>
