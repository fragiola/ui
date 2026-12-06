<script setup lang="ts">
import { Collapsible as CollapsiblePrimitive } from "@fragiola/primitives-vue/collapsible";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — one section on its own, the panel's box. `v-model:open`,
// `default-open` and `disabled` fall through to Fragiola Primitives'
// Collapsible.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CollapsiblePrimitive.Root data-slot="collapsible" :class="cn(foundation.panel(), 'overflow-hidden', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CollapsiblePrimitive.Root>
</template>
