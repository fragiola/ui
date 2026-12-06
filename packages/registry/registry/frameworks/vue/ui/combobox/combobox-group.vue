<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Group — a column of items under a GroupLabel.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.Group data-slot="combobox-group" :class="cn('flex flex-col gap-1', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Group>
</template>
