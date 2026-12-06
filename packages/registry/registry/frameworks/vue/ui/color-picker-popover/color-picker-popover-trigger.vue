<script setup lang="ts">
import { ColorPickerPopover as ColorPickerPopoverPrimitive } from "@fragiola/primitives-vue/color-picker-popover";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { ColorSwatch } from "#/ui/color-swatch";

// Trigger — an outline square Clickable (the control box, `h-control`)
// holding a ColorSwatch of the picker's colour; name it
// (`aria-label="Brand color"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorPickerPopoverPrimitive.Trigger
        data-slot="color-picker-popover-trigger"
        :class="
            cn(
                clickable({ variant: 'outline', shape: 'square' }),
                foundation.disabled(),
                'shrink-0 self-start p-1.5',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default" #default><ColorSwatch class="size-full rounded-sm" /></template>
    </ColorPickerPopoverPrimitive.Trigger>
</template>
