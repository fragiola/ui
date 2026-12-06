<script setup lang="ts">
import { ScrollArea as ScrollAreaPrimitive } from "@fragiola/primitives-vue/scroll-area";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Viewport — the element that scrolls. When it is a tab stop (its content
// overflows and holds nothing focusable) its ring is drawn inside
// (`focusInset`), as the box clips it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        :class="cn(foundation.focusInset(), 'size-full max-h-[inherit] rounded-[inherit]', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ScrollAreaPrimitive.Viewport>
</template>
