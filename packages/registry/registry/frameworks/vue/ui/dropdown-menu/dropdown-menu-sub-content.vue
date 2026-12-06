<script setup lang="ts">
import DropdownMenuContent from "./dropdown-menu-content.vue";

// SubContent — a submenu's Content: at the end side of its SubTrigger,
// aligned with it (-3px against the popup's padding). The consumer's
// `class` falls through to Content, which merges it.
const props = withDefaults(
    defineProps<{
        align?: "start" | "center" | "end";
        alignOffset?: number;
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
        sideOffset?: number;
    }>(),
    { align: "start", alignOffset: -3, side: "inline-end", sideOffset: 0 },
);
</script>

<template>
    <DropdownMenuContent
        data-slot="dropdown-menu-sub-content"
        :align="props.align"
        :align-offset="props.alignOffset"
        :side="props.side"
        :side-offset="props.sideOffset"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DropdownMenuContent>
</template>
