<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Empty — what shows when nothing matches, in secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.Empty data-slot="combobox-empty" :class="cn('p-2 text-sm text-palette-accent/85', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Empty>
</template>
