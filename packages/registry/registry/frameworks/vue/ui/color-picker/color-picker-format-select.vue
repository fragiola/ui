<script setup lang="ts">
import { ColorPicker as ColorPickerPrimitive } from "@fragiola/primitives-vue/color-picker";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// FormatSelect — a native select of the format, its options yours: a
// control box (`field.row` with the `field-control` marker, the one select
// that is its own box).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ColorPickerPrimitive.FormatSelect
        data-slot="color-picker-format-select"
        :class="
            cn(
                field.row(),
                foundation.disabled(),
                'field-control min-h-control w-auto shrink-0 cursor-pointer px-2',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ColorPickerPrimitive.FormatSelect>
</template>
