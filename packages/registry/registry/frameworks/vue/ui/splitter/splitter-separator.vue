<script setup lang="ts">
import { Splitter as SplitterPrimitive } from "@fragiola/splitter-vue";
import type { HTMLAttributes } from "vue";
import { split } from "#/families/split";
import { cn } from "#/lib/cn";

// A separator has no name of its own (`role="separator"`): "Resize" unless
// the consumer gives one — say what it resizes ("Resize the file tree"); a
// consumer's `aria-label` falls through over the default.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SplitterPrimitive.Separator data-slot="splitter-separator" aria-label="Resize" :class="cn(split.separator(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SplitterPrimitive.Separator>
</template>
