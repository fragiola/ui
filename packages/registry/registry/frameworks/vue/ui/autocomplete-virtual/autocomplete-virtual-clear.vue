<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import { XIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// Clear — a ghost Clickable with an ×, through `as`, shown while there
// is text.
</script>

<template>
    <AutocompletePrimitive.Clear
        data-slot="autocomplete-clear"
        :as="Clickable.Button"
        variant="ghost"
        shape="square"
        size="xs"
        aria-label="Clear"
    >
        <template #default="scope">
            <slot v-bind="scope ?? {}"><XIcon class="size-icon" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </AutocompletePrimitive.Clear>
</template>
