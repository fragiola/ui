<script setup lang="ts">
import { Toggle as TogglePrimitive } from "@fragiola/primitives-vue/toggle";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Toggle — a two-state button (`aria-pressed`): a Clickable whose pressed
// state is the foundation's `current` (the current tab's or page's mark),
// not the `checked` fill. Clickable's axes minus `solid`: `ghost` (the
// default), `outline` and `icon`, `size` and `shape`. `v-model:pressed`
// and `value` (in a ToggleGroup) fall through to Fragiola Primitives'
// Toggle. A toggle disabled by its group carries only `data-disabled`, so
// the foundation's `disabled` dims it.
const props = withDefaults(
    defineProps<{
        variant?: "ghost" | "outline" | "icon";
        size?: "xs" | "sm" | "md";
        shape?: "auto" | "square";
        disabled?: boolean;
        class?: HTMLAttributes["class"];
    }>(),
    { variant: "ghost" },
);
</script>

<template>
    <TogglePrimitive
        data-slot="toggle"
        :disabled="props.disabled"
        :class="
            cn(
                clickable({
                    variant: props.variant,
                    size: props.size,
                    shape: props.shape,
                    disabled: props.disabled || undefined,
                }),
                foundation.current(),
                foundation.disabled(),
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TogglePrimitive>
</template>
