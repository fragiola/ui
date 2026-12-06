<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import { Clickable } from "#/atoms/clickable";

// Action — wears Clickable.Button (outline, small). The consumer's class,
// `variant` and `size` fall through to the button.
</script>

<template>
    <ToastPrimitive.Action data-slot="toast-action" :as="Clickable.Button" variant="outline" size="sm">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToastPrimitive.Action>
</template>
