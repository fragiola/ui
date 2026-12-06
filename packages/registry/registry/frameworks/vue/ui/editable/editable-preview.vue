<script setup lang="ts">
import { Editable as EditablePrimitive } from "@fragiola/primitives-vue/editable";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Preview — the text (`accent`, the Input's value colour), with the `hover`
// fill and the inset ring on the box's area; the placeholder is secondary
// text.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <EditablePrimitive.Preview
        data-slot="editable-preview"
        :class="
            cn(
                foundation.hover(),
                foundation.focusInset(),
                'block min-h-control w-full min-w-0 cursor-text truncate px-3 py-2 text-sm text-palette-accent data-placeholder:text-palette-accent/85 data-disabled:pointer-events-none data-readonly:pointer-events-none',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </EditablePrimitive.Preview>
</template>
