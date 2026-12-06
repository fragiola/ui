<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox";

// Root — holds the selection (`v-model`, `multiple`), the typed text
// (`v-model:input-value`) and `items`, which fall through to Fragiola
// Primitives' Combobox.Root. It renders no element.
</script>

<template>
    <ComboboxPrimitive.Root data-slot="combobox">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Root>
</template>
