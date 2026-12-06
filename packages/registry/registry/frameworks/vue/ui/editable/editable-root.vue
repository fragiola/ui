<script setup lang="ts">
import { Editable as EditablePrimitive } from "@fragiola/primitives-vue/editable";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — a row: the Area, then the triggers; dimmed when disabled.
// `v-model:value`, `activation-mode`, `submit-mode`, `placeholder`,
// `@value-commit`, `@value-revert` and the form props fall through to
// Fragiola Primitives' Editable.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <EditablePrimitive.Root
        data-slot="editable"
        :class="cn(foundation.disabled(), 'flex w-full min-w-0 items-start gap-1', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </EditablePrimitive.Root>
</template>
