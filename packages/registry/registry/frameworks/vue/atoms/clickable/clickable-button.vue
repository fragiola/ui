<script setup lang="ts">
import { Button as ButtonPrimitive } from "@fragiola/primitives-vue/button";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import { clickable } from "./variants";

// Clickable.Button: Fragiola Primitives' Button with Clickable's surface.
// Every other prop (`type`, `native-button`, `focusable-when-disabled`) and
// listener falls through to the primitive; `as` and the `#render` slot are
// the primitive's (React's `render`).
const props = defineProps<{
    variant?: "solid" | "ghost" | "outline" | "icon";
    size?: "xs" | "sm" | "md";
    shape?: "auto" | "square";
    disabled?: boolean;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <ButtonPrimitive
        data-slot="clickable-button"
        :as="props.as"
        :disabled="props.disabled"
        :class="
            cn(
                clickable({
                    variant: props.variant,
                    size: props.size,
                    shape: props.shape,
                    disabled: props.disabled || undefined,
                }),
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ButtonPrimitive>
</template>
