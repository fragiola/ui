<script setup lang="ts">
import { ContextMenu as ContextMenuPrimitive } from "@fragiola/primitives-vue/context-menu";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Trigger — the area that opens the menu on right-click or long press.
// select-none is behavioural (no text selection on right-click), not a
// family's style.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" :class="cn('select-none', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ContextMenuPrimitive.Trigger>
</template>
