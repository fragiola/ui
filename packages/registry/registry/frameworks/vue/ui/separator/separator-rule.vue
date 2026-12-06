<script setup lang="ts">
import { Separator as SeparatorPrimitive } from "@fragiola/primitives-vue/separator";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Separator — Fragiola Primitives' Separator (`role="separator"`,
// `aria-orientation`) drawn in `bg-palette-line`. `orientation` and
// `decorative` fall through to the primitive; `class` overrides the size.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SeparatorPrimitive
        data-slot="separator"
        :class="
            cn(
                'shrink-0 bg-palette-line',
                'data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full',
                'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SeparatorPrimitive>
</template>
