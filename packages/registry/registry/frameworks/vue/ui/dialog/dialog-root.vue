<script setup lang="ts">
import { Dialog as DialogPrimitive } from "@fragiola/primitives-vue/dialog";

// Root — holds the dialog's state (`v-model:open`, `modal`, `handle`), which
// falls through to Fragiola Primitives' Dialog.Root. It renders no element.
</script>

<template>
    <DialogPrimitive.Root data-slot="dialog">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DialogPrimitive.Root>
</template>
