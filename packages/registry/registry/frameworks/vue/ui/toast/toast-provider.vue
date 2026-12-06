<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";

// Provider — owns the queue (its own, or `:toast-manager` from
// Toast.createToastManager); renders no element.
</script>

<template>
    <ToastPrimitive.Provider>
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToastPrimitive.Provider>
</template>
