<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import { Clickable } from "#/atoms/clickable";

// NextTrigger — Next: a solid Clickable.Button (a palette class from
// outside gives it its colour). Its `variant`, `size` and\n`class` fall through to the button.
</script>

<template>
    <StepsPrimitive.NextTrigger data-slot="steps-next-trigger" :as="Clickable.Button">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.NextTrigger>
</template>
