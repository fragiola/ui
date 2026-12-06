<script setup lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";

// Root — holds the menu's state (`v-model:open`, `modal`, `handle`), which
// falls through to Fragiola Primitives' Menu.Root. It renders no element.
</script>

<template>
    <MenuPrimitive.Root data-slot="dropdown-menu">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenuPrimitive.Root>
</template>
