<script setup lang="ts">
import { Toggle } from "#/ui/toggle";

// Toggle — a small Toggle that is one of the toolbar's items: Fragiola
// Primitives' toolbar reaches it with its roving focus, in a ToggleGroup
// too. Every other prop falls through to Toggle.
const props = withDefaults(defineProps<{ size?: "xs" | "sm" | "md" }>(), {
    size: "sm",
});
</script>

<template>
    <Toggle data-slot="toolbar-toggle" :size="props.size">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </Toggle>
</template>
