<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete";

// Root — holds the text (`v-model`, the value is what is typed), `items`,
// `filter`, `limit` and `mode`, which fall through to Fragiola Primitives'
// Autocomplete.Root. It renders no element.
</script>

<template>
    <AutocompletePrimitive.Root data-slot="autocomplete">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AutocompletePrimitive.Root>
</template>
