<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { FeaturedIcon } from "#/ui/featured-icon";

// Icon — a Featured Icon at `size-12`; its colour is the palette class it
// carries.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FeaturedIcon data-slot="empty-icon" :class="cn('mb-2 size-12', props.class)"><slot /></FeaturedIcon>
</template>
