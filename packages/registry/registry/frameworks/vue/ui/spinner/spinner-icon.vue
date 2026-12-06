<script setup lang="ts">
import { LoaderCircleIcon } from "@lucide/vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Spinner — a circle with a gap that turns, at the icon size, in the text's
// colour. It follows the motion axis (still at `none` and under
// prefers-reduced-motion). It is `role="status"` named "Loading"; pass
// another `aria-label`, or `aria-hidden` when the text beside it already
// says so (always inside a labelled control, a button).
const props = defineProps<{
    // `aria-hidden` (Vue casts a bare `aria-hidden` to `true`).
    ariaHidden?: boolean | "true" | "false";
    class?: HTMLAttributes["class"];
}>();

const hidden = computed(
    () => props.ariaHidden === true || props.ariaHidden === "true",
);
</script>

<template>
    <LoaderCircleIcon
        data-slot="spinner"
        :role="hidden ? undefined : 'status'"
        :aria-label="hidden ? undefined : 'Loading'"
        :aria-hidden="hidden ? 'true' : undefined"
        :class="cn('size-icon shrink-0 animate-spin', props.class)"
    />
</template>
