<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Body — the layer's body region.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="drawer-body" :class="cn(layer.body(), props.class)"><slot /></div>
</template>
