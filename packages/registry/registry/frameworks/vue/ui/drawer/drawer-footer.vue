<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { layer } from "#/families/layer";
import { cn } from "#/lib/cn";

// Footer — the layer's footer region.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="drawer-footer" :class="cn(layer.footer(), props.class)"><slot /></div>
</template>
