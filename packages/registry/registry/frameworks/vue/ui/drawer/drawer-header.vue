<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Header — the layer's header region.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="drawer-header" :class="cn(layer.header(), props.class)"><slot /></div>
</template>
