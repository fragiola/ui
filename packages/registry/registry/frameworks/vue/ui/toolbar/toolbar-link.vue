<script setup lang="ts">
import { Toolbar as ToolbarPrimitive } from "@fragiola/primitives-vue/toolbar";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// Link — the same small ghost Clickable, an `<a>`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToolbarPrimitive.Link
        data-slot="toolbar-link"
        :class="
            cn(
                clickable({ variant: 'ghost', size: 'sm' }),
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToolbarPrimitive.Link>
</template>
