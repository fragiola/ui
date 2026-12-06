<script setup lang="ts">
import { Tooltip as TooltipPrimitive } from "@fragiola/primitives-vue/tooltip";

// Trigger — the element the tooltip labels: a Clickable.Button, a
// Clickable.Link or any element, through `as` or the `#render` slot.
</script>

<template>
    <TooltipPrimitive.Trigger data-slot="tooltip-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TooltipPrimitive.Trigger>
</template>
