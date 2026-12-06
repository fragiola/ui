<script setup lang="ts">
import { Toolbar as ToolbarPrimitive } from "@fragiola/primitives-vue/toolbar";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Input — a bare field control (rule 3): it carries no box, so put it in a
// Field.Row / Field.Body like any input.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <ToolbarPrimitive.Input
        data-slot="toolbar-input"
        :class="
            cn(
                field.control(),
                'py-1',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </ToolbarPrimitive.Input>
</template>
