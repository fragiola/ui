<script setup lang="ts">
import { Dialog as DialogPrimitive } from "@fragiola/primitives-vue/dialog";

// Trigger — the button that opens the dialog, usually a Clickable through `as`.
</script>

<template>
    <DialogPrimitive.Trigger data-slot="dialog-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DialogPrimitive.Trigger>
</template>
