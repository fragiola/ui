<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// List — the listbox, a column. With the Root's `items`, its default
// slot renders each match (`v-slot="{ entry }"`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.List data-slot="combobox-list" :class="cn('flex flex-col gap-1', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.List>
</template>
