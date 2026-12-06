<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

// Separator — `menu.separator`, between groups.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CommandPrimitive.Separator data-slot="command-separator" :class="cn(menu.separator(), 'shrink-0', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CommandPrimitive.Separator>
</template>
