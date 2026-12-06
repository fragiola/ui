<script setup lang="ts">
import { PasswordInput as PasswordInputPrimitive } from "@fragiola/primitives-vue/password-input";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the bare control (`field.control`); the primitive switches its
// type and keeps the selection.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PasswordInputPrimitive.Input
        data-slot="password-input-input"
        :class="cn(field.control(), 'self-stretch', props.class)"
    />
</template>
