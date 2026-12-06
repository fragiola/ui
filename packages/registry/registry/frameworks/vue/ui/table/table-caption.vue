<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Caption — under the table (`caption-bottom`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <caption
        data-slot="table-caption"
        :class="
            cn(
                'mt-4 text-sm text-palette-accent/85',
                props.class,
            )
        "
    ><slot /></caption>
</template>
