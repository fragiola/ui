<script lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import { createMenuParts } from "#/families/menu/parts";

const { Content: MenuContent } = createMenuParts(MenuPrimitive);
</script>

<script setup lang="ts">
// SubContent — a submenu opens on the inline end (the primitive's default:
// the right in LTR, the left in RTL), so no side is given here; aligned with
// its SubTrigger (-3px against the popup's padding).
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
    }>(),
    { align: "start", alignOffset: -3, sideOffset: 0 },
);
</script>

<template>
    <MenuContent
        data-slot="menubar-sub-content"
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
