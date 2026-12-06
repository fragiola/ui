<script setup lang="ts">
import { Tabs as TabsPrimitive } from "@fragiola/primitives-vue/tabs";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — `v-model`, `default-value`, `orientation` and the activation mode
// fall through to Fragiola Primitives' Tabs.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TabsPrimitive.Root data-slot="tabs" :class="cn('flex flex-col gap-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TabsPrimitive.Root>
</template>
