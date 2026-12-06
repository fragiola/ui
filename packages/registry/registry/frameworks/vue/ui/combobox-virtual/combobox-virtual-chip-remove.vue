<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";
import { Clickable } from "#/atoms/clickable";

// ChipRemove — a ghost Clickable with an ×, through `as`, styled by
// `chip.remove`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.ChipRemove
        data-slot="combobox-chip-remove"
        :as="Clickable.Button"
        variant="ghost"
        shape="square"
        size="xs"
        aria-label="Remove"
        :class="cn(chip.remove(), props.class)"
    >
        <template #default="scope">
            <slot v-bind="scope ?? {}"><XIcon class="size-icon-xs" /></slot>
        </template>
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
    </ComboboxPrimitive.ChipRemove>
</template>
