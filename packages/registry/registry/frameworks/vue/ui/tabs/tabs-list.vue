<script setup lang="ts">
import { Tabs as TabsPrimitive } from "@fragiola/primitives-vue/tabs";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// List — the relative container the indicator is positioned against.
// The border on the list's block-end (horizontal) or inline-end (vertical)
// is the track the indicator sits on: a role, not a colour.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TabsPrimitive.List data-slot="tabs-list" :class="cn('relative flex w-fit items-center gap-1', 'data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:border-b data-[orientation=horizontal]:border-palette-line', 'data-[orientation=vertical]:flex-col data-[orientation=vertical]:border-e data-[orientation=vertical]:border-palette-line', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TabsPrimitive.List>
</template>
