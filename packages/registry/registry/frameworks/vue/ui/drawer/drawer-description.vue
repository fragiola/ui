<script setup lang="ts">
import { Drawer as DrawerPrimitive } from "@fragiola/primitives-vue/drawer";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Description — wears Text.Paragraph through `as`; the primitive's id for
// aria-describedby stays on the element.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DrawerPrimitive.Description
        data-slot="drawer-description"
        :as="props.as ?? Text.Paragraph"
        :class="cn(layer.description(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DrawerPrimitive.Description>
</template>
