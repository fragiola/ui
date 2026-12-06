<script setup lang="ts">
import { cn } from "#/lib/cn";
import type { HTMLAttributes } from "vue";

// Title — the label type, in the text column (after the Icon when there is
// one).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div
        data-slot="alert-title"
        :class="
            cn(
                'group-has-data-[slot=alert-icon]/alert:col-start-2',
                'min-h-5 font-medium leading-5',
                props.class,
            )
        "
    ><slot /></div>
</template>
