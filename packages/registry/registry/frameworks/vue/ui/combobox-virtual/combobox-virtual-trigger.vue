<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import { ChevronDownIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// Trigger — a ghost Clickable with the chevron, through `as`: no button
// style here. Its label and class fall through to the button.
</script>

<template>
    <ComboboxPrimitive.Trigger
        data-slot="combobox-trigger"
        :as="Clickable.Button"
        variant="ghost"
        shape="square"
        size="xs"
        aria-label="Show options"
    >
        <template #default="scope">
            <slot v-bind="scope ?? {}"><ChevronDownIcon class="size-icon text-palette-accent/85" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </ComboboxPrimitive.Trigger>
</template>
