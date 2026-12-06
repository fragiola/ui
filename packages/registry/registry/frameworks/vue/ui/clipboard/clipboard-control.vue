<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Control — the field's box (`field.row`) around the Input and the Trigger,
// for a value shown beside its copy button.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="clipboard-control" :class="cn(field.row(), 'min-h-control items-center pe-0.5', props.class)">
        <slot />
    </div>
</template>
