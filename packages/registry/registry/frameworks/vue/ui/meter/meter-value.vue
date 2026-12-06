<script setup lang="ts">
import { Meter as MeterPrimitive } from "@fragiola/primitives-vue/meter";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Value — the formatted value, secondary text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MeterPrimitive.Value
        data-slot="meter-value"
        :class="
            cn(
                'text-sm tabular-nums text-palette-accent/85',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MeterPrimitive.Value>
</template>
