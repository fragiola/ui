<script setup lang="ts">
import { MiniMapMask as MiniMapMaskPrimitive } from "@fragiola/flow-vue/minimap";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// MiniMapMask — what the root does not show, veiled.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MiniMapMaskPrimitive
        data-slot="flow-minimap-mask"
        :class="cn(graph.minimapMask(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MiniMapMaskPrimitive>
</template>
