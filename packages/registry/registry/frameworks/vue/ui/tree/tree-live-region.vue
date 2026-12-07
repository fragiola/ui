<script setup lang="ts">
import { Tree as TreePrimitive } from "@fragiola/tree-vue";
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// The live region: visually hidden. It says what the root's `announce`
// returns; without one, nothing.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TreePrimitive.LiveRegion data-slot="tree-live-region" :class="cn(tree.liveRegion(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TreePrimitive.LiveRegion>
</template>
