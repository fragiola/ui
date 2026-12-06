<script setup lang="ts">
import { OTPField as OTPFieldPrimitive } from "@fragiola/primitives-vue/otp-field";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the row of slots, `length` of them (required, as the
// primitive's). `v-model:value`, `validation-type`
// (digits by default) and `@value-complete` fall through to Fragiola
// Primitives' OTPField.Root, which moves the focus between slots and fills
// them from a paste.
const props = defineProps<{ length: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <OTPFieldPrimitive.Root
        data-slot="otp-field"
        :length="props.length"
        :class="cn('flex w-fit items-center gap-2 has-disabled:opacity-50', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </OTPFieldPrimitive.Root>
</template>
