<script lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import { createMenuParts } from "#/families/menu/parts";

const { Content: MenuContent } = createMenuParts(MenuPrimitive);
</script>

<script setup lang="ts">
// Content — the factory's Content; its side follows the bar's orientation
// (below a horizontal bar, beside a vertical one), so none is given unless
// the consumer gives one. `class` falls through to the factory's Content.
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
    }>(),
    { align: "start", sideOffset: 4 },
);
</script>

<template>
    <MenuContent
        data-slot="menubar-content"
        :align="props.align"
        :align-offset="props.alignOffset"
        :side="props.side"
        :side-offset="props.sideOffset"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenuContent>
</template>
