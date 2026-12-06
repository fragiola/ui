<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";

// Portal — Fragiola Primitives' Portal renders no element of its own: the
// div here carries the portal's slot and the consumer's attributes, so
// everything keyed on `drawer-portal` (the embeds' overlay promotion,
// readers' selectors) finds it, as in React.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    container?: HTMLElement | string | null;
    keepMounted?: boolean;
}>();
</script>

<template>
    <DrawerPrimitive.Portal :container="props.container" :keep-mounted="props.keepMounted">
        <div data-slot="drawer-portal" v-bind="$attrs"><slot /></div>
    </DrawerPrimitive.Portal>
</template>
