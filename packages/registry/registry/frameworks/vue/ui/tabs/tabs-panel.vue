<script setup lang="ts">
import { Tabs as TabsPrimitive } from "@fragiola/primitives-vue/tabs";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Panel — a tab stop, its ring drawn inside. Enter only: the new panel
// fades in and slides a hair from the side the activated tab sits on
// (`data-activation-direction`). No ending-style rule on purpose: with one,
// the leaving panel stays mounted and the two stack for a frame.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TabsPrimitive.Panel data-slot="tabs-panel" :value="props.value" :class="cn(foundation.focusInset(), 'flex flex-col gap-2', 'transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none', 'data-starting-style:opacity-0', 'data-starting-style:data-[activation-direction=left]:-translate-x-2', 'data-starting-style:data-[activation-direction=right]:translate-x-2', 'data-starting-style:data-[activation-direction=up]:-translate-y-2', 'data-starting-style:data-[activation-direction=down]:translate-y-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TabsPrimitive.Panel>
</template>
