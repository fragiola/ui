<script setup lang="ts">
import { SegmentedControl as SegmentedControlPrimitive } from "@fragiola/primitives-vue/segmented-control";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// ItemText — the segment's label, truncated.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SegmentedControlPrimitive.ItemText
        data-slot="segmented-control-item-text"
        :class="
            cn(
                'truncate',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SegmentedControlPrimitive.ItemText>
</template>
