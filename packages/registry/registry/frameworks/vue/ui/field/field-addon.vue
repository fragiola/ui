<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Addon (OUTSIDE) — sibling of Body, inside Row. `side` is `data-side`, in
// logical vocabulary (inline-start / inline-end invert in RTL, block-start /
// block-end do not), never a variant. Default inline-end.
const props = withDefaults(
    defineProps<{
        side?: "inline-start" | "inline-end" | "block-start" | "block-end";
        class?: HTMLAttributes["class"];
    }>(),
    { side: "inline-end" },
);
</script>

<template>
    <div data-slot="field-addon" :data-side="props.side" :class="cn(field.addon(), props.class)"><slot /></div>
</template>
