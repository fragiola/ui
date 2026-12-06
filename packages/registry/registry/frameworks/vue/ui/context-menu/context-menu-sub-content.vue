<script setup lang="ts">
import ContextMenuContent from "./context-menu-content.vue";

// SubContent — a submenu's Content, at the end side of its SubTrigger. Every
// other placement prop and the `class` fall through to Content.
const props = withDefaults(
    defineProps<{
        side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
    }>(),
    { side: "inline-end" },
);
</script>

<template>
    <ContextMenuContent data-slot="context-menu-sub-content" :side="props.side">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ContextMenuContent>
</template>
