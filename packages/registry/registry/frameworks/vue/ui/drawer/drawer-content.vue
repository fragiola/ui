<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// Content — the column inside the popup, with the corner close button
// (Clickable.Button, icon, small) unless `:show-close="false"`.
const props = withDefaults(
    defineProps<{ showClose?: boolean; class?: HTMLAttributes["class"] }>(),
    { showClose: true },
);
</script>

<template>
    <DrawerPrimitive.Content data-slot="drawer-content" :class="cn('flex flex-col', props.class)">
        <DrawerPrimitive.Close
            v-if="props.showClose"
            :as="Clickable.Button"
            variant="icon"
            shape="square"
            size="sm"
            aria-label="Close"
            class="absolute top-4 end-4"
        >
            <XIcon />
        </DrawerPrimitive.Close>
        <slot />
    </DrawerPrimitive.Content>
</template>
