<script setup lang="ts">
import { Popover as PopoverPrimitive } from "@fragiola/primitives-vue/popover";

// Trigger — the button that opens the popover, usually a Clickable through `as`.
</script>

<template>
    <PopoverPrimitive.Trigger data-slot="popover-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PopoverPrimitive.Trigger>
</template>
