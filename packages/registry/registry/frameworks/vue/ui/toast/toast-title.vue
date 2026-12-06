<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import type { HTMLAttributes } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Title — the toast's `title` (or the slot's content), in the label type.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToastPrimitive.Title data-slot="toast-title" :class="cn(family.title(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToastPrimitive.Title>
</template>
