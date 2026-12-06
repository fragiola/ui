<script setup lang="ts">
import { AlertDialog as AlertDialogPrimitive } from "@fragiola/primitives-vue/alert-dialog";

// Trigger — the button that opens the alert dialog, usually a Clickable
// through `as`. Its props are Dialog.Trigger's, with an AlertDialog handle.
</script>

<template>
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AlertDialogPrimitive.Trigger>
</template>
