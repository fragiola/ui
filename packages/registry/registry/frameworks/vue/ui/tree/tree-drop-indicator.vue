<script setup lang="ts">
import { DropIndicator as DropIndicatorPrimitive } from "@fragiola/tree-vue/drag-and-drop";
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// Where a drag would drop: inside the root, after the items. It renders only
// while there is a target.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DropIndicatorPrimitive data-slot="tree-drop-indicator" :class="cn(tree.dropIndicator(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DropIndicatorPrimitive>
</template>
