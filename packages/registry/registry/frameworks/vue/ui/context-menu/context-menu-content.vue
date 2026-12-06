<script lang="ts">
import { ContextMenu as ContextMenuPrimitive } from "@fragiola/primitives-vue/context-menu";
import { createMenuParts } from "#/families/menu/parts";

const { Content: MenuContent } = createMenuParts(ContextMenuPrimitive);
</script>

<script setup lang="ts">
// Content — the factory's Content at the pointer: on its inline end,
// aligned to its start. The consumer's `class` falls through to the
// factory's Content, which merges it.
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
    }>(),
    { align: "start", alignOffset: 4, side: "inline-end", sideOffset: 0 },
);
</script>

<template>
    <MenuContent
        data-slot="context-menu-content"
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
