<script setup lang="ts">
import { Toolbar as ToolbarPrimitive } from "@fragiola/primitives-vue/toolbar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Group — the tools that belong together, a gap apart.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToolbarPrimitive.Group
        data-slot="toolbar-group"
        :class="
            cn(
                'flex items-center gap-1 data-[orientation=vertical]:flex-col',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToolbarPrimitive.Group>
</template>
