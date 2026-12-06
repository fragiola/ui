<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Clickable } from "#/atoms/clickable";
import { cn } from "#/lib/cn";

// GroupAction — Clickable's icon button at a 20px measure (a local measure,
// not a new size). Its hit area grows past its box where there is no
// pointer precision: outside the desktop container.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <Clickable.Button
        data-slot="sidebar-group-action"
        variant="icon"
        shape="square"
        size="xs"
        :class="
            cn(
                'absolute end-3 top-3.5 size-5',
                'after:absolute after:-inset-2 @2xl/sidebar:after:hidden',
                'group-data-[collapsible=icon]/sidebar:hidden',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </Clickable.Button>
</template>
