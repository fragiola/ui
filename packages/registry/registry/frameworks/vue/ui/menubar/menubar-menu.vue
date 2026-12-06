<script setup lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";

// Menu — one menu of the bar (the primitive's Menu.Root). It renders no
// element.
</script>

<template>
    <MenuPrimitive.Root data-slot="menubar-menu">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenuPrimitive.Root>
</template>
