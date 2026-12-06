<script setup lang="ts">
import { NumberField as NumberFieldPrimitive } from "@fragiola/primitives-vue/number-field";
import { ChevronsLeftRightIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// ScrubAreaCursor — the cursor drawn while scrubbing (the primitive hides the
// pointer); a sideways chevron unless given content.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NumberFieldPrimitive.ScrubAreaCursor
        data-slot="number-field-scrub-area-cursor"
        :class="
            cn(
                'text-palette-contrast drop-shadow-sm [&_svg:not([class*=\'size-\'])]:size-icon',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default && !$slots.render" #default>
            <ChevronsLeftRightIcon />
        </template>
    </NumberFieldPrimitive.ScrubAreaCursor>
</template>
