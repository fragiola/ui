<script setup lang="ts">
import { ScrollArea as ScrollAreaPrimitive } from "@fragiola/primitives-vue/scroll-area";

// Content — what scrolls, measured by the primitive.
</script>

<template>
    <ScrollAreaPrimitive.Content data-slot="scroll-area-content">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ScrollAreaPrimitive.Content>
</template>
