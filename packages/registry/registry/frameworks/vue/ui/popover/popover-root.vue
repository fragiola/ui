<script setup lang="ts">
import { Popover as PopoverPrimitive } from "@fragiola/primitives-vue/popover";

// Root — holds the popover's state (`v-model:open`, `modal`, `handle`),
// which falls through to Fragiola Primitives' Popover.Root. It renders no
// element.
</script>

<template>
    <PopoverPrimitive.Root data-slot="popover">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PopoverPrimitive.Root>
</template>
