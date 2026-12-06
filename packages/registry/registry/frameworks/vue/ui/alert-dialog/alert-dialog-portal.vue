<script setup lang="ts">
import { AlertDialog as AlertDialogPrimitive } from "@fragiola/primitives-vue/alert-dialog";

// Portal — Fragiola Primitives' Portal renders no element of its own: the
// div here carries the portal's slot and the consumer's attributes, so
// everything keyed on `alert-dialog-portal` (the embeds' overlay promotion,
// readers' selectors) finds it, as in React.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    container?: HTMLElement | string | null;
    keepMounted?: boolean;
}>();
</script>

<template>
    <AlertDialogPrimitive.Portal :container="props.container" :keep-mounted="props.keepMounted">
        <div data-slot="alert-dialog-portal" v-bind="$attrs"><slot /></div>
    </AlertDialogPrimitive.Portal>
</template>
