<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { toast as family } from "#/families/toast";
import { cn } from "#/lib/cn";

// Close — the corner button (Clickable.Button, icon, small), an X unless the
// slot gives other content.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToastPrimitive.Close
        data-slot="toast-close"
        aria-label="Close"
        :as="Clickable.Button"
        variant="icon"
        shape="square"
        size="sm"
        :class="cn(family.close(), props.class)"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <slot><XIcon /></slot>
    </ToastPrimitive.Close>
</template>
