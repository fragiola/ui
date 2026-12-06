<script setup lang="ts">
import { Accordion as AccordionPrimitive } from "@fragiola/primitives-vue/accordion";
import type { HTMLAttributes } from "vue";
import { disclosure } from "#/families/disclosure";
import { cn } from "#/lib/cn";

// Trigger — a `group`: a chevron inside with
// `transition-transform group-data-[panel-open]:rotate-180` turns when the
// panel opens.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AccordionPrimitive.Trigger data-slot="accordion-trigger" :class="cn(disclosure.trigger(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AccordionPrimitive.Trigger>
</template>
