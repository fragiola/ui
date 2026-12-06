<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select-virtual";

// Root — Fragiola Primitives' Select.Root: `items` (`{ value, label,
// disabled? }`, every item, the labels known while closed), `v-model:value`,
// `v-model:open` and every other prop fall through. No PrimitivesDirection:
// Vue is on Fragiola Primitives only, every part reads the one provider.
</script>

<template>
    <SelectPrimitive.Root data-slot="select">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SelectPrimitive.Root>
</template>
