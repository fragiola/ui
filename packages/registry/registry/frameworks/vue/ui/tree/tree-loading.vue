<script setup lang="ts">
import { LoaderCircleIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { iconSize } from "#/atoms/icon";
import { tree } from "#/families/tree";
import { cn } from "#/lib/cn";

// The row shown while an item's children load (the asyncChildren() feature),
// one level below it. Put it in the item, after its row. Its words are the
// default slot ("Loading…" unless given).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div data-slot="tree-loading" aria-hidden="true" :class="cn(tree.loading(), props.class)">
        <span :class="tree.statusMark()"><LoaderCircleIcon :class="iconSize.buttonSm" /></span><slot>Loading…</slot>
    </div>
</template>
