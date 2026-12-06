<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Separator — the consumer's icon (a chevron that the browser's direction
// mirrors, or `rtl:rotate-180` on it), in secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <li data-slot="breadcrumb-separator" aria-hidden="true" :class="cn(foundation.secondary(), 'inline-flex items-center [&_svg]:size-icon-sm', props.class)"><slot /></li>
</template>
