<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Body — the rows; the last one has no rule under it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <tbody
        data-slot="table-body"
        :class="
            cn(
                '[&_tr:last-child]:border-0',
                props.class,
            )
        "
    ><slot /></tbody>
</template>
