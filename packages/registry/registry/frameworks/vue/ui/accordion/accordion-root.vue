<script setup lang="ts">
import { Accordion as AccordionPrimitive } from "@fragiola/primitives-vue/accordion";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — the group's box, items divided by the palette's line.
// `v-model`, `default-value`, `open-multiple` (default true) and the
// orientation fall through to Fragiola Primitives' Accordion.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AccordionPrimitive.Root data-slot="accordion" :class="cn(foundation.panel(), 'flex flex-col divide-y divide-palette-line overflow-hidden', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AccordionPrimitive.Root>
</template>
