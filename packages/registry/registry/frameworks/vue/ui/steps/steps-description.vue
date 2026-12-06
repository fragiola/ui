<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Description — a line under the title, in secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <span data-slot="steps-description" :class="cn(foundation.secondary(), 'block text-sm', props.class)"><slot /></span>
</template>
