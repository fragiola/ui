<script setup lang="ts">
import { Command as CommandPrimitive } from "@fragiola/primitives-vue/command";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — a panel (`foundation.panel`), a column that clips. The search text
// (`v-model:input-value`), `filter`, `pages` and the listeners fall through to
// Fragiola Primitives' Command.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CommandPrimitive.Root
        data-slot="command"
        :class="cn(foundation.panel(), 'flex size-full flex-col overflow-hidden', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CommandPrimitive.Root>
</template>
