<script setup lang="ts">
import { HoverCard as HoverCardPrimitive } from "@fragiola/primitives-vue/hover-card";

// Root — holds the card's state (`v-model:open`, `delay`, `close-delay`),
// which falls through to Fragiola Primitives' HoverCard.Root. It renders no
// element.
</script>

<template>
    <HoverCardPrimitive.Root data-slot="hover-card">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </HoverCardPrimitive.Root>
</template>
