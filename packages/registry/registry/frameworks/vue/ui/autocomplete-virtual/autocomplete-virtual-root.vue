<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import { PrimitivesDirection } from "#/lib/primitives-backed";

// Root — holds the text (`v-model`, the value is what is typed), `items`,
// `filter`, `limit` and `mode`, which fall through to Fragiola Primitives'
// Autocomplete.Root. It renders no element.
// The virtual twin wraps it in the bridge's PrimitivesDirection, as React's.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <PrimitivesDirection>
        <AutocompletePrimitive.Root data-slot="autocomplete" v-bind="$attrs">
            <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
        </AutocompletePrimitive.Root>
    </PrimitivesDirection>
</template>
