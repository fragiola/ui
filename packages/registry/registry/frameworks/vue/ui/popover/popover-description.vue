<script setup lang="ts">
import { Popover as PopoverPrimitive } from "@fragiola/primitives-vue/popover";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { Text } from "#/atoms/text";
import { cn } from "#/lib/cn";

// Description — wears Text.Paragraph through `as`, in secondary text; the
// primitive's id for aria-describedby stays on the element.
const props = defineProps<{ as?: AsProp; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PopoverPrimitive.Description
        data-slot="popover-description"
        :as="props.as ?? Text.Paragraph"
        :class="cn('text-palette-accent/85', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PopoverPrimitive.Description>
</template>
