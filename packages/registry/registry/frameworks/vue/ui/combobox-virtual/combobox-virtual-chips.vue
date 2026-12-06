<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import type { HTMLAttributes } from "vue";
import { chip } from "#/families/chip";
import { cn } from "#/lib/cn";

// Chips — the chip family's group: in a multiple combobox, the box that
// holds the chips and the input.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.Chips data-slot="combobox-chips" :class="cn(chip.group(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Chips>
</template>
