<script setup lang="ts">
import { Accordion as AccordionPrimitive } from "@fragiola/primitives-vue/accordion";
import type { HTMLAttributes } from "vue";
import { disclosure } from "#/families/disclosure";
import { cn } from "#/lib/cn";

// Panel — the part that opens and closes (its height animates).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AccordionPrimitive.Panel data-slot="accordion-panel" :class="cn(disclosure.panel(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AccordionPrimitive.Panel>
</template>
