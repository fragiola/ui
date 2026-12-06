<script setup lang="ts">
import { Clipboard as ClipboardPrimitive } from "@fragiola/primitives-vue/clipboard";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — a row, copying its `value`. `timeout` and `announcement` (what the polite live
// region says after a copy) fall through to Fragiola Primitives'
// Clipboard.Root.
const props = defineProps<{ value: string; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ClipboardPrimitive.Root data-slot="clipboard"
        :value="props.value" :class="cn('flex min-w-0 items-center gap-2', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ClipboardPrimitive.Root>
</template>
