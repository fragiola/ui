<script setup lang="ts">
import { Select as SelectPrimitive } from "@fragiola/primitives-vue/select";
import type { HTMLAttributes } from "vue";
import { menu } from "#/families/menu";
import { cn } from "#/lib/cn";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SelectPrimitive.Separator data-slot="select-separator" :class="cn(menu.separator(), props.class)" />
</template>
