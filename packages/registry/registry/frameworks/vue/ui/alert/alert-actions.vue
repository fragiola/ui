<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Actions — a row of buttons under the text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="alert-actions"
        :class="
            cn(
                'group-has-data-[slot=alert-icon]/alert:col-start-2',
                'mt-2 flex flex-wrap items-center gap-2',
                props.class,
            )
        "
    ><slot /></div>
</template>
