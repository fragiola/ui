<script setup lang="ts">
import { Tree as TreePrimitive } from "@fragiola/tree-vue";
import type { HTMLAttributes } from "vue";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// An item's children (`role="group"`), rendered while it is expanded
// (`keep-mounted` falls through). Its default slot gets each child,
// `v-slot="{ item }"` (React's children function).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <TreePrimitive.Group data-slot="tree-group" :class="cn(tree.group(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </TreePrimitive.Group>
</template>
