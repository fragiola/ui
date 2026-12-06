<script setup lang="ts">
import { Meter as MeterPrimitive } from "@fragiola/primitives-vue/meter";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — the `meter` role. `value` is declared (the primitive requires it);
// `min`, `max` and `format` fall through to Fragiola Primitives'
// Meter.Root, which supplies the ARIA.
const props = defineProps<{ value: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MeterPrimitive.Root
        data-slot="meter"
        :value="props.value"
        :class="
            cn(
                'flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MeterPrimitive.Root>
</template>
