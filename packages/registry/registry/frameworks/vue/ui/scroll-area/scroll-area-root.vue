<script setup lang="ts">
import { ScrollArea as ScrollAreaPrimitive } from "@fragiola/primitives-vue/scroll-area";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the box; its size is the consumer's class.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ScrollAreaPrimitive.Root data-slot="scroll-area" :class="cn('relative min-h-0 overflow-hidden', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ScrollAreaPrimitive.Root>
</template>
