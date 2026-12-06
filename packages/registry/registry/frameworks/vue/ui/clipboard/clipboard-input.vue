<script setup lang="ts">
import { Clipboard as ClipboardPrimitive } from "@fragiola/primitives-vue/clipboard";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — the read-only value, the bare control (`field.control`); name it
// (`aria-label`, or a label's `for`). A failed copy focuses it with its
// text selected, to copy by hand.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ClipboardPrimitive.Input
        data-slot="clipboard-input"
        :class="cn(field.control(), 'flex-1 truncate font-mono text-xs', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ClipboardPrimitive.Input>
</template>
