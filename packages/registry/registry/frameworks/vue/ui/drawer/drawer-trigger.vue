<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";

// Trigger — the button that opens the drawer, usually a Clickable through
// `as`. Its props are Dialog.Trigger's, with a Drawer handle.
</script>

<template>
    <DrawerPrimitive.Trigger data-slot="drawer-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Trigger>
</template>
