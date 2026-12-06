<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { badge } from "./variants";

// Badge: a `<span>` with the badge's fill. Tone is a palette class from
// outside (`class="palette-danger"`), never a variant.
const props = defineProps<{
    variant?: "soft" | "solid" | "outline";
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <span data-slot="badge" :class="cn(badge({ variant: props.variant }), props.class)"><slot /></span>
</template>
