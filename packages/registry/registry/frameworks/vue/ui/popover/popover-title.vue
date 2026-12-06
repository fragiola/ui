<script setup lang="ts">
import { Popover as PopoverPrimitive } from "@fragiola/primitives-vue/popover";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { cn } from "#/lib/cn";

// Title — wears Text.Heading at the h2 level through the `#render` slot; the
// primitive's id for aria-labelledby stays on the element. A `#render` of
// the consumer's replaces it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PopoverPrimitive.Title data-slot="popover-title" :class="cn('text-palette-contrast', props.class)">
        <template v-if="!$slots.render" #render="{ props: part, children }">
            <Text.Heading v-bind="part" as="h2"><component :is="children" /></Text.Heading>
        </template>
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PopoverPrimitive.Title>
</template>
