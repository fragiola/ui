<script setup lang="ts">
import { Autocomplete as AutocompletePrimitive } from "@fragiola/primitives-vue/autocomplete-virtual";
import { ChevronDownIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// Trigger — a ghost Clickable with the chevron, through `as`. Its label
// (`aria-label`) and class fall through to the button, replacing the
// default label.
</script>

<template>
    <AutocompletePrimitive.Trigger
        data-slot="autocomplete-trigger"
        :as="Clickable.Button"
        variant="ghost"
        shape="square"
        size="xs"
        aria-label="Show suggestions"
    >
        <template #default="scope">
            <slot v-bind="scope ?? {}"><ChevronDownIcon class="size-icon text-palette-accent/85" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </AutocompletePrimitive.Trigger>
</template>
