<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Link — every page is a ghost Clickable.Link; the current one (`active`) is
// told apart by aria-current="page", which `foundation.current()` styles. A
// router's link goes through `as`, which falls through to Clickable.Link.
const props = defineProps<{
    /** Whether this is the current page. Sets aria-current and the fill. */
    active?: boolean;
    class?: HTMLAttributes["class"];
}>();
</script>

<template>
    <Clickable.Link
        data-slot="pagination-link"
        :aria-current="props.active ? 'page' : undefined"
        variant="ghost"
        size="sm"
        shape="square"
        :class="cn(foundation.current(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </Clickable.Link>
</template>
