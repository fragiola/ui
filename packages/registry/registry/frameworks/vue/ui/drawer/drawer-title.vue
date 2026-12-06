<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Title — wears Text.Heading at the h2 level through the `#render` slot (the
// heading brings the typography, layer.title only the palette); the
// primitive's id for aria-labelledby stays on the element. A `#render` of
// the consumer's replaces it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DrawerPrimitive.Title data-slot="drawer-title" :class="cn(layer.title(), props.class)">
        <template v-if="!$slots.render" #render="{ props: part, children }">
            <Text.Heading v-bind="part" as="h2"><component :is="children" /></Text.Heading>
        </template>
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Title>
</template>
