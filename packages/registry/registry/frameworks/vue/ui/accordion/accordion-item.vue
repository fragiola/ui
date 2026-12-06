<script setup lang="ts">
import { Accordion as AccordionPrimitive } from "@fragiola/primitives-vue/accordion";
import { type HTMLAttributes, useId } from "vue";
import { cn } from "#/lib/cn";

// Item — one section. Its value is optional, as in React: without one the
// item gets an id of its own (Fragiola Primitives requires it).
const props = defineProps<{ value?: string; class?: HTMLAttributes["class"] }>();
const id = useId();
</script>

<template>
    <AccordionPrimitive.Item data-slot="accordion-item" :value="props.value ?? id" :class="cn(props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AccordionPrimitive.Item>
</template>
