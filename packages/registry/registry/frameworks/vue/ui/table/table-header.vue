<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Header — the soft header band.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <thead
        data-slot="table-header"
        :class="
            cn(
                'bg-palette-soft [&_tr]:border-b',
                props.class,
            )
        "
    ><slot /></thead>
</template>
