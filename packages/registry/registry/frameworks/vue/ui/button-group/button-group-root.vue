<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the row (`orientation`: horizontal, or vertical), a `role="group"`
// (name it with `aria-label`). The join is logical, so it mirrors in RTL.
const props = withDefaults(
    defineProps<{
        orientation?: "horizontal" | "vertical";
        class?: HTMLAttributes["class"];
    }>(),
    { orientation: "horizontal" },
);
</script>

<template>
    <!-- a fieldset is a form group with a legend; a row of buttons is an ARIA group -->
    <div
        data-slot="button-group"
        role="group"
        :data-orientation="props.orientation"
        :class="
            cn(
                'group/button-group flex w-fit items-stretch',
                '*:focus-visible:relative *:focus-visible:z-10',
                'data-[orientation=horizontal]:[&>*:not(:first-child)]:rounded-s-none',
                'data-[orientation=horizontal]:[&>*:not(:first-child)]:border-s-0',
                'data-[orientation=horizontal]:[&>*:not(:last-child)]:rounded-e-none',
                'data-[orientation=vertical]:flex-col',
                'data-[orientation=vertical]:[&>*:not(:first-child)]:rounded-t-none',
                'data-[orientation=vertical]:[&>*:not(:first-child)]:border-t-0',
                'data-[orientation=vertical]:[&>*:not(:last-child)]:rounded-b-none',
                props.class,
            )
        "
    >
        <slot />
    </div>
</template>
