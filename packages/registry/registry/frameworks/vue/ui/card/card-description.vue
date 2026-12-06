<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Description — secondary text (`foundation.secondary`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <p data-slot="card-description" :class="cn(foundation.secondary(), 'text-sm', props.class)"><slot /></p>
</template>
