<script setup lang="ts">
import { CircleAlertIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { iconSize } from "#/atoms/icon";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// The row shown after an item's children failed to load, one level below
// it. Put it in the item, after its row; a Retry inside it loads again.
// The failure is announced through the root's `announce` (`load-error`).
// Its words are the default slot ("Could not load." unless given).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="tree-load-error" :class="cn(tree.loadError(), props.class)">
        <span :class="tree.statusMark()"><CircleAlertIcon :class="iconSize.buttonSm" /></span><slot>Could not load.</slot>
    </div>
</template>
