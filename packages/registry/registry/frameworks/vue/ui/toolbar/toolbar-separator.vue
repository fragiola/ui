<script setup lang="ts">
import { Toolbar as ToolbarPrimitive } from "@fragiola/primitives-vue/toolbar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Separator — a 1px `line` rule across the toolbar's axis.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToolbarPrimitive.Separator
        data-slot="toolbar-separator"
        :class="
            cn(
                'shrink-0 bg-palette-line',
                'data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px',
                'data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToolbarPrimitive.Separator>
</template>
