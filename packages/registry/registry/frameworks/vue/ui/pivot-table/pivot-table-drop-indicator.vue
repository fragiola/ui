<script setup lang="ts">
import { DropIndicator as DropIndicatorPrimitive } from "@fragiola/pivot-table-vue/drag-and-drop";
import type { HTMLAttributes } from "vue";
import { pivot } from "#/families/pivot";
import { cn } from "#/lib/cn";

// DropIndicator — where a drag would drop, from the drag and drop entry: put
// one inside each area (through its `#render` slot). Rendered only while a
// drag points at its area (never without dragAndDrop()).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <DropIndicatorPrimitive data-slot="pivot-table-drop-indicator" :class="cn(pivot.dropIndicator(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </DropIndicatorPrimitive>
</template>
