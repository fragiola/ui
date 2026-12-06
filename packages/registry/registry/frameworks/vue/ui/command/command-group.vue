<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// Group — a group of items under a GroupLabel.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CommandPrimitive.Group data-slot="command-group" :class="cn('flex flex-col', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CommandPrimitive.Group>
</template>
