<script setup lang="ts">
import { Combobox as ComboboxPrimitive } from "@fragiola/primitives-vue/combobox-virtual";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Status — the live region that announces the matches, visually hidden.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ComboboxPrimitive.Status data-slot="combobox-status" :class="cn('sr-only', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ComboboxPrimitive.Status>
</template>
