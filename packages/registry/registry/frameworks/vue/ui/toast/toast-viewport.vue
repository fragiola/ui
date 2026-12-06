<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import type { HTMLAttributes } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Viewport — the stack in the page's corner, through a portal (F6 reaches
// it). The consumer's attributes land on the viewport, not on the portal.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport data-slot="toast-viewport" v-bind="$attrs" :class="cn(family.viewport(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
</template>
