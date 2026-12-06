<script setup lang="ts">
import { computed, type HTMLAttributes, useAttrs } from "vue";
import { cn } from "#/lib/cn";

// Featured Icon — an icon in a tinted circle: the palette's `soft` tint with
// the icon in its `accent`, so its colour is only the palette class it
// carries or inherits. No colour or size variant: the size is a class
// (`size-12`), the icon the illustration size unless it sets its own.
//
// Decorative by default (`aria-hidden`); with an `aria-label` (or
// `aria-labelledby`) it is an image (`role="img"`), no longer hidden.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const attrs = useAttrs();
const labelled = computed(
    () =>
        attrs["aria-label"] !== undefined ||
        attrs["aria-labelledby"] !== undefined,
);
</script>

<template>
    <span
        data-slot="featured-icon"
        :role="labelled ? 'img' : undefined"
        :aria-hidden="labelled ? undefined : true"
        :class="
            cn(
                'inline-flex size-10 shrink-0 items-center justify-center rounded-full',
                'bg-palette-soft text-palette-accent',
                `[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-lg`,
                props.class,
            )
        "
    ><slot /></span>
</template>
