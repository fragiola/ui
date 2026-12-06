<script setup lang="ts">
import { OTPField as OTPFieldPrimitive } from "@fragiola/primitives-vue/otp-field";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — one slot: the field's box (`field.row`) around one centred
// character, `h-control` square. Name every slot by its position
// ("Digit 2 of 6").
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <OTPFieldPrimitive.Input
        data-slot="otp-field-input"
        :class="
            cn(
                field.row(),
                'field-control h-control w-9 shrink-0 px-0 text-center text-base tabular-nums caret-palette-ring disabled:cursor-not-allowed',
                props.class,
            )
        "
    />
</template>
