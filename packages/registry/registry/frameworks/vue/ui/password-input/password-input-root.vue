<script setup lang="ts">
import { PasswordInput as PasswordInputPrimitive } from "@fragiola/primitives-vue/password-input";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Root — the control's area (`field.body`), inside a Field.Row that draws the
// box. `v-model:value`, `v-model:visible` and the rest fall through to
// Fragiola Primitives' PasswordInput.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <PasswordInputPrimitive.Root data-slot="password-input" :class="cn(field.body(), 'items-center', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </PasswordInputPrimitive.Root>
</template>
