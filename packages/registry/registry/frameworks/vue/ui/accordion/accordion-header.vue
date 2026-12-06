<script setup lang="ts">
import { Accordion as AccordionPrimitive } from "@fragiola/primitives-vue/accordion";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Header — the heading around the trigger.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AccordionPrimitive.Header data-slot="accordion-header" :class="cn('flex', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AccordionPrimitive.Header>
</template>
