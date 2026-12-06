<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// List — the option list, scrolling under the input.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CommandPrimitive.List data-slot="command-list" :class="cn('flex max-h-80 scroll-py-2 flex-col overflow-x-hidden overflow-y-auto p-2 outline-none', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CommandPrimitive.List>
</template>
