<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";

// Portal — Fragiola Primitives' Portal renders no element of its own: the
// div here carries the portal's slot and the consumer's attributes, so
// everything keyed on `navigation-menu-portal` (the embeds' overlay
// promotion, readers' selectors) finds it, as in React.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ container?: Element | string | null }>();
</script>

<template>
    <NavigationMenuPrimitive.Portal :container="props.container">
        <div data-slot="navigation-menu-portal" v-bind="$attrs"><slot /></div>
    </NavigationMenuPrimitive.Portal>
</template>
