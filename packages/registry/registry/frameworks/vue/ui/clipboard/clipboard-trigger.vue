<script setup lang="ts">
import { Clipboard as ClipboardPrimitive } from "@fragiola/primitives-vue/clipboard";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";
import ClipboardIndicator from "./clipboard-indicator.vue";

// Trigger — a ghost square Clickable that copies the Root's `value`; while
// copied it is `ring`, the "on" colour. Its content is the Indicator by
// default. An icon-only one is named with `aria-label`; a labelled one
// (`class="aspect-auto px-3"`) reads the state in its default slot
// (`#default="{ state }"`), so its visible text ("Copy link", then
// "Copied") names it in both states (WCAG 2.5.3, Label in Name).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ClipboardPrimitive.Trigger
        data-slot="clipboard-trigger"
        :class="
            cn(
                clickable({ variant: 'ghost', shape: 'square', size: 'sm' }),
                'shrink-0 data-copied:text-palette-ring',
                props.class,
            )
        "
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope ?? {}"><ClipboardIndicator /></slot>
        </template>
    </ClipboardPrimitive.Trigger>
</template>
