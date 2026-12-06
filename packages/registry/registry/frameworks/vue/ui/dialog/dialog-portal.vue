<script setup lang="ts">
import { Dialog as DialogPrimitive } from "@fragiola/primitives-vue/dialog";

// Portal — Fragiola Primitives' Portal renders no element of its own: the
// div here carries the portal's slot and the consumer's attributes, so
// everything keyed on `dialog-portal` (the embeds' overlay promotion,
// readers' selectors) finds it, as in React.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
    container?: HTMLElement | string | null;
    keepMounted?: boolean;
}>();
</script>

<template>
    <DialogPrimitive.Portal :container="props.container" :keep-mounted="props.keepMounted">
        <div data-slot="dialog-portal" v-bind="$attrs"><slot /></div>
    </DialogPrimitive.Portal>
</template>
