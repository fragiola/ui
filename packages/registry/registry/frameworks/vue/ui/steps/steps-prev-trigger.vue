<script setup lang="ts">
import { Steps as StepsPrimitive } from "@fragiola/primitives-vue/steps";
import { Clickable } from "#/atoms/clickable";

// PrevTrigger — Back: an outline Clickable.Button. Its `variant`, `size` and\n`class` fall through to the button.
</script>

<template>
    <StepsPrimitive.PrevTrigger data-slot="steps-prev-trigger" :as="Clickable.Button" variant="outline">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </StepsPrimitive.PrevTrigger>
</template>
