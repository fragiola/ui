<script setup lang="ts">
import { AlertDialog as AlertDialogPrimitive } from "@fragiola/primitives-vue/alert-dialog";

// Root — holds the alert dialog's state (`v-model:open`, `modal`, `handle`), which
// falls through to Fragiola Primitives' AlertDialog.Root. It renders no element.
</script>

<template>
    <AlertDialogPrimitive.Root data-slot="alert-dialog">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AlertDialogPrimitive.Root>
</template>
