<script setup lang="ts">
import { type ComponentPublicInstance, onMounted, useTemplateRef, watch } from "vue";
import { Card } from "#/ui/card";

// A step's heading, the page's h1. When the block moves to a step, its
// heading takes the focus (`focus`), so a keyboard or screen reader user
// lands on what changed instead of on a button that is gone.
const props = defineProps<{ id: string; focus: boolean }>();
const heading = useTemplateRef<ComponentPublicInstance>("heading");
const take = () => (heading.value?.$el as HTMLElement | undefined)?.focus();
onMounted(() => {
    if (props.focus) take();
});
watch(
    () => props.focus,
    (focus) => {
        if (focus) take();
    },
    { flush: "post" },
);
</script>

<template>
    <Card.Title :id="props.id" ref="heading" as="h1" :tabindex="-1" class="outline-none"><slot /></Card.Title>
</template>
