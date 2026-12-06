<script setup lang="ts">
import { Tooltip as TooltipPrimitive } from "@fragiola/primitives-vue/tooltip";

// Provider — wraps a group of tooltips and shares their delay: moving from
// one trigger to the next opens the second at once. Renders no element.
</script>

<template>
    <TooltipPrimitive.Provider data-slot="tooltip-provider">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TooltipPrimitive.Provider>
</template>
