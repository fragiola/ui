<script setup lang="ts">
import { Collapsible as CollapsiblePrimitive } from "@fragiola/primitives-vue/collapsible";
import type { HTMLAttributes } from "vue";
import { disclosure } from "#/families/disclosure";
import { cn } from "#/lib/cn";

// Panel — the part that opens and closes (its height animates).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CollapsiblePrimitive.Panel data-slot="collapsible-panel" :class="cn(disclosure.panel(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CollapsiblePrimitive.Panel>
</template>
