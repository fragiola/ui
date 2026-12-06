<script setup lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";

// Trigger — the button that opens the menu. Usually worn by a Clickable
// through `as` (React's `render`).
</script>

<template>
    <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenuPrimitive.Trigger>
</template>
