<script setup lang="ts">
import { Popover as PopoverPrimitive } from "@fragiola/primitives-vue/popover";
import { Clickable } from "#/atoms/clickable";

// Close — wears Clickable.Button (ghost, small). The consumer's class falls
// through to the button, which merges it, and so do its `variant` and
// `size`, each replacing its default.
</script>

<template>
    <PopoverPrimitive.Close data-slot="popover-close" :as="Clickable.Button" variant="ghost" size="sm">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PopoverPrimitive.Close>
</template>
