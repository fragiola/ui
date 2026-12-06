<script setup lang="ts">
import { Clipboard as ClipboardPrimitive } from "@fragiola/primitives-vue/clipboard";
import { CheckIcon, CopyIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Indicator — the icon that follows the status: a copy icon, a check while
// copied (or the default slot, which gets `{ state }`); hidden from
// assistive technology, so it never names the Trigger.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ClipboardPrimitive.Indicator data-slot="clipboard-indicator" :class="cn('inline-flex items-center gap-2', props.class)">
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope ?? {}">
                <CheckIcon v-if="scope?.state?.copied" />
                <CopyIcon v-else />
            </slot>
        </template>
    </ClipboardPrimitive.Indicator>
</template>
