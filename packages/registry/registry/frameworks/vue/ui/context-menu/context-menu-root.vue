<script setup lang="ts">
import { ContextMenu as ContextMenuPrimitive } from "@fragiola/primitives-vue/context-menu";

// Root — holds the menu's state (`v-model:open`), which falls through to
// Fragiola Primitives' ContextMenu.Root. It renders no element.
</script>

<template>
    <ContextMenuPrimitive.Root data-slot="context-menu">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ContextMenuPrimitive.Root>
</template>
