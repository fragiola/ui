<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";

// Value — the selection as text, or what its default slot renders from
// `value` (the chips of a multiple combobox). It renders no element of
// its own, so it takes no class.
</script>

<template>
    <ComboboxPrimitive.Value data-slot="combobox-value">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Value>
</template>
