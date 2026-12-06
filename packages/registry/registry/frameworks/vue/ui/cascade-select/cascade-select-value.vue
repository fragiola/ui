<script setup lang="ts">
import { CascadeSelect as CascadeSelectPrimitive } from "@fragiola/primitives-vue/cascade-select";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Value — the chosen leaf's label, or the whole path joined by `separator`;
// the `placeholder` in secondary text while nothing is chosen.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CascadeSelectPrimitive.Value
        data-slot="cascade-select-value"
        :class="cn('truncate text-sm text-palette-accent data-placeholder:text-palette-accent/85', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CascadeSelectPrimitive.Value>
</template>
