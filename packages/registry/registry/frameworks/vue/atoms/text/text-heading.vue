<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { tv } from "tailwind-variants";

const headingVariants = tv({
    base: "font-semibold text-palette-contrast",
    variants: {
        hierarchy: {
            h1: "text-2xl",
            h2: "text-xl",
            h3: "text-lg",
        },
    },
});

// The heading's level is its element, and its size follows the level
// (`as="h2"` is an `<h2>` at the h2 size), as in React.
const props = withDefaults(
    defineProps<{ as?: "h1" | "h2" | "h3"; class?: HTMLAttributes["class"] }>(),
    { as: "h1" },
);
</script>

<template>
    <component
        :is="props.as"
        :class="cn(headingVariants({ hierarchy: props.as }), props.class)"
        ><slot
    /></component>
</template>
