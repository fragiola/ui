<script setup lang="ts">
import { PasswordInput as PasswordInputPrimitive } from "@fragiola/primitives-vue/password-input";
import { EyeIcon, EyeOffIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// VisibilityTrigger — a toggle button (`aria-pressed`, `aria-controls` the
// input) whose name is yours (`aria-label="Show password"`): a small ghost
// Clickable at the area's inline end, with the eye (hidden) or the crossed
// eye (shown) unless given content.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PasswordInputPrimitive.VisibilityTrigger
        data-slot="password-input-visibility-trigger"
        :class="
            cn(
                clickable({ variant: 'ghost', shape: 'square', size: 'sm' }),
                'me-0.5 shrink-0 text-palette-accent/85',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default && !$slots.render" #default>
            <EyeIcon class="in-data-visible:hidden" />
            <EyeOffIcon class="hidden in-data-visible:block" />
        </template>
    </PasswordInputPrimitive.VisibilityTrigger>
</template>
