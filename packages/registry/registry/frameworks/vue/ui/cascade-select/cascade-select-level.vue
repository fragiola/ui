<script setup lang="ts">
import { CascadeSelect as CascadeSelectPrimitive } from "@fragiola/primitives-vue/cascade-select";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Level — one list per depth (`depth`), a `line` rule between them
// (logical). Its default slot gets the level's `items` (React's function
// child) and renders an Item for each.
const props = defineProps<{ depth: number; class?: HTMLAttributes["class"] }>();
</script>

<template>
    <CascadeSelectPrimitive.Level
        data-slot="cascade-select-level"
        :depth="props.depth"
        :class="
            cn(
                'flex max-h-72 min-w-40 flex-col gap-px overflow-y-auto p-2 not-first:border-s not-first:border-palette-line',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </CascadeSelectPrimitive.Level>
</template>
