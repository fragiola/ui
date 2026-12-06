<script lang="ts">
import type { InjectionKey } from "vue";

// Fragiola Primitives marks no toast "behind" the frontmost one (Base UI's
// Content does, `data-behind`): the Root knows its toast's index and hands
// it to its Content.
export const ToastBehindKey: InjectionKey<() => boolean> = Symbol("ToastBehind");
</script>

<script setup lang="ts">
import { type ToastObject, Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import { type HTMLAttributes, provide } from "vue";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Root — one toast of the queue (`:toast`): the swipe, the timer and the
// announcement are the primitive's.
const props = defineProps<{
    toast: ToastObject<unknown>;
    class?: HTMLAttributes["class"];
}>();
provide(ToastBehindKey, () => props.toast.index > 0);
</script>

<template>
    <ToastPrimitive.Root data-slot="toast" :toast="props.toast" :class="cn(family.root(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToastPrimitive.Root>
</template>
