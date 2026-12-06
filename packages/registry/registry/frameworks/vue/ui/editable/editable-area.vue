<script setup lang="ts">
import { Editable as EditablePrimitive } from "@fragiola/primitives-vue/editable";
import type { HTMLAttributes } from "vue";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";

// Area — the field's box (`field.row`), its stroke transparent while the
// Preview shows: the text sits where the Input's value will, so starting an
// edit only draws the box around it. It rings while the Input has the focus.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <EditablePrimitive.Area
        data-slot="editable-area"
        :class="cn(field.row(), 'min-w-0 flex-1 not-data-editing:border-transparent', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </EditablePrimitive.Area>
</template>
