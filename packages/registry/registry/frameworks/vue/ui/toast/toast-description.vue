<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import type { HTMLAttributes } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Description — the toast's `description` (or the slot's content), in
// secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToastPrimitive.Description data-slot="toast-description" :class="cn(family.description(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToastPrimitive.Description>
</template>
