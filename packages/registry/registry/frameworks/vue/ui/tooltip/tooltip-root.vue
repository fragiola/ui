<script setup lang="ts">
import { Tooltip as TooltipPrimitive } from "@fragiola/primitives-vue/tooltip";

// Root — holds one tooltip's state (`v-model:open`, delays), which falls
// through to Fragiola Primitives' Tooltip.Root. It renders no element.
</script>

<template>
    <TooltipPrimitive.Root data-slot="tooltip">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TooltipPrimitive.Root>
</template>
