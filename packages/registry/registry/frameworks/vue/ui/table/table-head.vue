<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Head — a header cell, in the contrast role.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <th
        data-slot="table-head"
        :class="
            cn(
                'h-10 px-3 text-start align-middle font-medium text-palette-contrast',
                props.class,
            )
        "
    ><slot /></th>
</template>
