<script setup lang="ts">
import { Meter as MeterPrimitive } from "@fragiola/primitives-vue/meter";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Label — a field label.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MeterPrimitive.Label
        data-slot="meter-label"
        :class="
            cn(
                field.label(),
                'text-sm',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MeterPrimitive.Label>
</template>
