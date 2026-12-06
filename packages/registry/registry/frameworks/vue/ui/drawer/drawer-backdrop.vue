<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import type { HTMLAttributes } from "vue";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Backdrop — the layer's scrim.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DrawerPrimitive.Backdrop data-slot="drawer-backdrop" :class="cn(layer.backdrop(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Backdrop>
</template>
