<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";

// Root — holds the drawer's state (`v-model:open`, `swipe-direction`, snap
// points, `modal`), which falls through to Fragiola Primitives'
// Drawer.Root. It renders no element.
</script>

<template>
    <DrawerPrimitive.Root data-slot="drawer">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Root>
</template>
