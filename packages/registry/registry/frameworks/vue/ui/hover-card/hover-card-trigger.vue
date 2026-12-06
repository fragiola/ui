<script setup lang="ts">
import { HoverCard as HoverCardPrimitive } from "@fragiola/primitives-vue/hover-card";

// Trigger — the link itself (an `<a>`): wear Text.Link through `as`, or any
// element.
</script>

<template>
    <HoverCardPrimitive.Trigger data-slot="hover-card-trigger">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </HoverCardPrimitive.Trigger>
</template>
