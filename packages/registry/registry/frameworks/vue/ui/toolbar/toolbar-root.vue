<script setup lang="ts">
import { Toolbar as ToolbarPrimitive } from "@fragiola/primitives-vue/toolbar";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — a panel (`foundation.panel`) holding one tab stop; `orientation`
// and `loop-focus` fall through to Fragiola Primitives' Toolbar.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToolbarPrimitive.Root
        data-slot="toolbar"
        :class="
            cn(
                foundation.panel(),
                'flex w-fit items-center gap-1 p-1 data-[orientation=vertical]:flex-col',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToolbarPrimitive.Root>
</template>
