<script lang="ts">
import { Menu as MenuPrimitive } from "@fragiola/primitives-vue/menu";
import { createMenuParts } from "#/families/menu/parts";

const { Content: MenuContent } = createMenuParts(MenuPrimitive);
</script>

<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Content — the factory's Content (portal, positioner, popup) with the
// dropdown's placement: below the trigger, aligned to its start, 4px away.
// It scrolls inside the room the positioner leaves (`--available-height`).
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
        class?: HTMLAttributes["class"];
    }>(),
    { align: "start", alignOffset: 0, side: "bottom", sideOffset: 4 },
);
</script>

<template>
    <MenuContent
        data-slot="dropdown-menu-content"
        :align="props.align"
        :align-offset="props.alignOffset"
        :side="props.side"
        :side-offset="props.sideOffset"
        :class="
            cn(
                'max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenuContent>
</template>
