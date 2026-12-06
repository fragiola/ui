<script setup lang="ts">
import { Meter as MeterPrimitive } from "@fragiola/primitives-vue/meter";
import type { HTMLAttributes } from "vue";
import { track } from "#/families/track";
import { cn } from "#/lib/cn";

// Track — the rail, a whole row under the label and value.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MeterPrimitive.Track
        data-slot="meter-track"
        :class="
            cn(
                track.rail(),
                'basis-full overflow-hidden',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MeterPrimitive.Track>
</template>
