<script setup lang="ts">
import { Meter as MeterPrimitive } from "@fragiola/primitives-vue/meter";
import type { HTMLAttributes } from "vue";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Indicator — the fill, sized from the inline start (inverts under RTL).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MeterPrimitive.Indicator
        data-slot="meter-indicator"
        :class="
            cn(
                track.fill(),
                'inset-y-0 transition-[width] duration-150',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MeterPrimitive.Indicator>
</template>
