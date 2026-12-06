<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";

// Chip — the chip family's item: a soft badge, the same chip as a Tags
// Input's tag.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.Chip data-slot="combobox-chip" :class="cn(chip.item(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Chip>
</template>
