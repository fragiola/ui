<script setup lang="ts">
import { Collapsible as CollapsiblePrimitive } from "@fragiola/primitives-vue/collapsible";
import type { HTMLAttributes } from "vue";
import { disclosure } from "#/families/disclosure";
import { cn } from "#/lib/cn";

// Trigger — a `group`: a chevron inside with
// `transition-transform group-data-[panel-open]:rotate-180` turns when the
// panel opens.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" :class="cn(disclosure.trigger(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CollapsiblePrimitive.Trigger>
</template>
