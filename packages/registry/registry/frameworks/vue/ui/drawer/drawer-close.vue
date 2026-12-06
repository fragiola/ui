<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import { Clickable } from "#/atoms/clickable";

// Close — wears Clickable.Button (ghost, small). The consumer's class falls
// through to the button, which merges it, and so do its `variant` and
// `size`, each replacing its default (as the layer's Close).
</script>

<template>
    <DrawerPrimitive.Close data-slot="drawer-close" :as="Clickable.Button" variant="ghost" size="sm">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Close>
</template>
