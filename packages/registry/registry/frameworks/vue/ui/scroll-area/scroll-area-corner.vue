<script setup lang="ts">
import { ScrollArea as ScrollAreaPrimitive } from "@fragiola/primitives-vue/scroll-area";

// Corner — where the two scrollbars meet.
</script>

<template>
    <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ScrollAreaPrimitive.Corner>
</template>
