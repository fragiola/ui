<script setup lang="ts">
import { ToggleGroup as ToggleGroupPrimitive } from "@fragiola/primitives-vue/toggle-group";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// ToggleGroup — the root directly (not a namespace). `v-model:value` (the
// pressed values), `multiple`, `orientation`, `loop-focus` and `disabled` fall
// through to Fragiola Primitives' ToggleGroup. It draws nothing: its toggles
// are Toggle, a gap apart.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToggleGroupPrimitive
        data-slot="toggle-group"
        :class="
            cn(
                'inline-flex w-fit items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToggleGroupPrimitive>
</template>
