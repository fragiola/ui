<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import { XIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";

// Clear — a ghost Clickable with an ×, through `as`.
</script>

<template>
    <ComboboxPrimitive.Clear
        data-slot="combobox-clear"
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
    </ComboboxPrimitive.Clear>
</template>
