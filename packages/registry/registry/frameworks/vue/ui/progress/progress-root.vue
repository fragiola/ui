<script setup lang="ts">
import { Progress as ProgressPrimitive } from "@fragiola/primitives-vue/progress";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the `progressbar`: `value` (`null` for indeterminate); `min`,
// `max` and `format` fall through to Fragiola Primitives' Progress.Root,
// which supplies the ARIA.
const props = defineProps<{
    value: number | null;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <ProgressPrimitive.Root
        data-slot="progress"
        :value="props.value"
        :class="cn('flex w-full flex-col gap-2', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ProgressPrimitive.Root>
</template>
