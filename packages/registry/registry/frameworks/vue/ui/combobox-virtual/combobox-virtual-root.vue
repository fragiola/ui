<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import { PrimitivesDirection } from "#/lib/primitives-backed";

// Root — holds the selection (`v-model`, `multiple`), the typed text
// (`v-model:input-value`) and `items`, which fall through to Fragiola
// Primitives' Combobox.Root. It renders no element.
// The virtual twin wraps it in the bridge's PrimitivesDirection, as React's.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <PrimitivesDirection>
        <ComboboxPrimitive.Root data-slot="combobox" v-bind="$attrs">
            <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
        </ComboboxPrimitive.Root>
    </PrimitivesDirection>
</template>
